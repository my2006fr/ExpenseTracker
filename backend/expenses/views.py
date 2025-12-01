from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, IsAdminUser, AllowAny
from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.models import User
from django.utils import timezone
from datetime import datetime, timedelta
from django.db.models import Q, Sum, Count
from django.http import FileResponse, HttpResponse
from django.conf import settings
import json

from .models import (
    UserProfile, UserTheme, Expense, WeeklyBudget,
    SiteSettings, Suggestion, Notification, UserProgress
)
from .serializers import (
    UserRegistrationSerializer, UserSerializer, UserProfileSerializer,
    UserThemeSerializer, ExpenseSerializer, WeeklyBudgetSerializer,
    SiteSettingsSerializer, SuggestionSerializer, NotificationSerializer,
    UserProgressSerializer
)
from .utils import generate_ai_recommendations, check_savings_threshold, create_weekly_pdf


class IsNotBlocked(permissions.BasePermission):
    """Check if user is not blocked"""
    def has_permission(self, request, view):
        if request.user.is_authenticated:
            try:
                profile = request.user.profile
                return not profile.is_blocked
            except UserProfile.DoesNotExist:
                return True
        return False


@api_view(['POST'])
@permission_classes([AllowAny])
def register(request):
    """User registration"""
    serializer = UserRegistrationSerializer(data=request.data)
    if serializer.is_valid():
        user = serializer.save()
        return Response({
            'message': 'User registered successfully',
            'user': UserSerializer(user).data
        }, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([AllowAny])
def login_view(request):
    """User login"""
    username = request.data.get('username')
    password = request.data.get('password')
    
    if not username or not password:
        return Response({'error': 'Username and password required'}, status=status.HTTP_400_BAD_REQUEST)
    
    user = authenticate(username=username, password=password)
    if user:
        # Check if user is blocked
        try:
            profile = user.profile
            if profile.is_blocked:
                return Response({'error': 'Your account has been blocked'}, status=status.HTTP_403_FORBIDDEN)
        except UserProfile.DoesNotExist:
            pass
        
        login(request, user)
        return Response({
            'message': 'Login successful',
            'user': UserSerializer(user).data
        })
    return Response({'error': 'Invalid credentials'}, status=status.HTTP_401_UNAUTHORIZED)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def logout_view(request):
    """User logout"""
    logout(request)
    return Response({'message': 'Logout successful'})


@api_view(['GET', 'PUT'])
@permission_classes([IsAuthenticated, IsNotBlocked])
def profile(request):
    """Get or update user profile"""
    if request.method == 'GET':
        serializer = UserSerializer(request.user)
        return Response(serializer.data)
    
    elif request.method == 'PUT':
        serializer = UserSerializer(request.user, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET', 'PUT'])
@permission_classes([IsAuthenticated, IsNotBlocked])
def theme(request):
    """Get or update user theme"""
    theme_obj, created = UserTheme.objects.get_or_create(user=request.user)
    
    if request.method == 'GET':
        serializer = UserThemeSerializer(theme_obj)
        return Response(serializer.data)
    
    elif request.method == 'PUT':
        serializer = UserThemeSerializer(theme_obj, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class ExpenseViewSet(viewsets.ModelViewSet):
    serializer_class = ExpenseSerializer
    permission_classes = [IsAuthenticated, IsNotBlocked]

    def get_queryset(self):
        return Expense.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class WeeklyBudgetViewSet(viewsets.ModelViewSet):
    serializer_class = WeeklyBudgetSerializer
    permission_classes = [IsAuthenticated, IsNotBlocked]

    def get_queryset(self):
        return WeeklyBudget.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        week_start = serializer.validated_data.get('week_start')
        week_end = serializer.validated_data.get('week_end')
        
        if not week_end:
            week_end = week_start + timedelta(days=6)
        
        budget = serializer.save(
            user=self.request.user,
            week_end=week_end
        )
        budget.calculate_metrics()
        
        # Generate AI recommendations
        generate_ai_recommendations(budget)
        
        # Check savings and propose adjustments
        check_savings_threshold(budget)

    @action(detail=True, methods=['post'])
    def calculate(self, request, pk=None):
        """Recalculate budget metrics"""
        budget = self.get_object()
        budget.calculate_metrics()
        generate_ai_recommendations(budget)
        check_savings_threshold(budget)
        serializer = self.get_serializer(budget)
        return Response(serializer.data)

    @action(detail=True, methods=['post'])
    def generate_pdf(self, request, pk=None):
        """Generate PDF timetable for the week"""
        budget = self.get_object()
        pdf_path = create_weekly_pdf(budget)
        
        if pdf_path:
            budget.pdf_file = pdf_path
            budget.pdf_generated = True
            budget.save()
            
            return FileResponse(
                open(pdf_path, 'rb'),
                content_type='application/pdf',
                filename=f'weekly_budget_{budget.week_start}.pdf'
            )
        return Response({'error': 'Failed to generate PDF'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)




class SuggestionViewSet(viewsets.ModelViewSet):
    serializer_class = SuggestionSerializer
    permission_classes = [IsAuthenticated, IsNotBlocked]

    def get_queryset(self):
        if self.request.user.is_staff:
            return Suggestion.objects.all()
        return Suggestion.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class NotificationViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = NotificationSerializer
    permission_classes = [IsAuthenticated, IsNotBlocked]

    def get_queryset(self):
        return Notification.objects.filter(user=self.request.user)

    @action(detail=True, methods=['post'])
    def mark_read(self, request, pk=None):
        """Mark notification as read"""
        notification = self.get_object()
        notification.is_read = True
        notification.save()
        return Response({'message': 'Notification marked as read'})


# Admin Views
@api_view(['GET', 'PUT'])
@permission_classes([IsAdminUser])
def site_settings(request):
    """Get or update site settings"""
    settings_obj = SiteSettings.get_settings()
    
    if request.method == 'GET':
        serializer = SiteSettingsSerializer(settings_obj)
        return Response(serializer.data)
    
    elif request.method == 'PUT':
        serializer = SiteSettingsSerializer(settings_obj, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
@permission_classes([IsAdminUser])
def admin_dashboard(request):
    """Admin dashboard statistics"""
    total_users = User.objects.count()
    active_users = User.objects.filter(profile__is_blocked=False).count()
    blocked_users = User.objects.filter(profile__is_blocked=True).count()
    
    # Get weekly progress
    current_week_start = timezone.now().date() - timedelta(days=timezone.now().date().weekday())
    weekly_progress = UserProgress.objects.filter(
        week_start=current_week_start
    ).order_by('-savings_percentage')[:10]
    
    # Get best progress
    best_progress = UserProgress.objects.order_by('-savings_percentage').first()
    
    return Response({
        'total_users': total_users,
        'active_users': active_users,
        'blocked_users': blocked_users,
        'weekly_progress': UserProgressSerializer(weekly_progress, many=True).data,
        'best_progress': UserProgressSerializer(best_progress).data if best_progress else None,
    })


@api_view(['POST'])
@permission_classes([IsAdminUser])
def block_user(request, user_id):
    """Block a user"""
    try:
        user = User.objects.get(id=user_id)
        profile, created = UserProfile.objects.get_or_create(user=user)
        profile.is_blocked = True
        profile.blocked_at = timezone.now()
        profile.save()
        
        # Create notification
        Notification.objects.create(
            user=user,
            type='blocked',
            title='Account Blocked',
            message='Your account has been blocked by an administrator. Please contact support for more information.'
        )
        
        return Response({'message': 'User blocked successfully'})
    except User.DoesNotExist:
        return Response({'error': 'User not found'}, status=status.HTTP_404_NOT_FOUND)


@api_view(['POST'])
@permission_classes([IsAdminUser])
def unblock_user(request, user_id):
    """Unblock a user"""
    try:
        user = User.objects.get(id=user_id)
        profile = user.profile
        profile.is_blocked = False
        profile.blocked_at = None
        profile.save()
        
        return Response({'message': 'User unblocked successfully'})
    except User.DoesNotExist:
        return Response({'error': 'User not found'}, status=status.HTTP_404_NOT_FOUND)


@api_view(['POST'])
@permission_classes([IsAdminUser])
def send_progress_ad(request):
    """Send best progress as ad to all users"""
    best_progress = UserProgress.objects.order_by('-savings_percentage').first()
    
    if not best_progress:
        return Response({'error': 'No progress data available'}, status=status.HTTP_400_BAD_REQUEST)
    
    # Create notification for all users
    users = User.objects.filter(profile__is_blocked=False)
    notifications = []
    for user in users:
        notifications.append(
            Notification(
                user=user,
                type='ad',
                title='🌟 Great Savings Achievement!',
                message=f"User {best_progress.user.username} achieved {best_progress.savings_percentage}% savings this week! Keep up the great work!"
            )
        )
    
    Notification.objects.bulk_create(notifications)
    
    # Add to site settings ads
    site_settings = SiteSettings.get_settings()
    ads = site_settings.ads or []
    ads.append({
        'title': 'Great Savings Achievement',
        'message': f"User {best_progress.user.username} achieved {best_progress.savings_percentage}% savings!",
        'created_at': timezone.now().isoformat()
    })
    site_settings.ads = ads
    site_settings.save()
    
    return Response({'message': 'Ad sent to all users'})


@api_view(['GET'])
@permission_classes([IsAdminUser])
def user_list(request):
    """Get list of all users"""
    users = User.objects.all()
    user_data = []
    for user in users:
        try:
            profile = user.profile
            user_data.append({
                'id': user.id,
                'username': user.username,
                'email': user.email,
                'first_name': user.first_name,
                'last_name': user.last_name,
                'is_staff': user.is_staff,
                'is_superuser': user.is_superuser,
                'is_blocked': profile.is_blocked,
                'date_joined': user.date_joined,
            })
        except UserProfile.DoesNotExist:
            user_data.append({
                'id': user.id,
                'username': user.username,
                'email': user.email,
                'first_name': user.first_name,
                'last_name': user.last_name,
                'is_staff': user.is_staff,
                'is_superuser': user.is_superuser,
                'is_blocked': False,
                'date_joined': user.date_joined,
            })
    return Response(user_data)


@api_view(['GET'])
@permission_classes([AllowAny])
def public_site_settings(request):
    """Get public site settings (no auth required)"""
    settings_obj = SiteSettings.get_settings()
    serializer = SiteSettingsSerializer(settings_obj)
    return Response(serializer.data)
