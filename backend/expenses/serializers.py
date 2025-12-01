from rest_framework import serializers
from django.contrib.auth.models import User
from django.contrib.auth import authenticate
from .models import (
    UserProfile, UserTheme, Expense, WeeklyBudget,
    SiteSettings, Suggestion, Notification, UserProgress
)


class UserRegistrationSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)
    password_confirm = serializers.CharField(write_only=True, min_length=8)

    class Meta:
        model = User
        fields = ('username', 'email', 'password', 'password_confirm', 'first_name', 'last_name')

    def validate(self, attrs):
        if attrs['password'] != attrs['password_confirm']:
            raise serializers.ValidationError("Passwords don't match")
        return attrs

    def create(self, validated_data):
        validated_data.pop('password_confirm')
        user = User.objects.create_user(
            username=validated_data['username'],
            email=validated_data.get('email', ''),
            password=validated_data['password'],
            first_name=validated_data.get('first_name', ''),
            last_name=validated_data.get('last_name', ''),
        )
        UserProfile.objects.create(user=user)
        UserTheme.objects.create(user=user)
        return user


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ('id', 'username', 'email', 'first_name', 'last_name', 'date_joined')
        read_only_fields = ('id', 'date_joined')


class UserProfileSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)

    class Meta:
        model = UserProfile
        fields = ('id', 'user', 'is_blocked', 'blocked_at', 'created_at', 'updated_at')
        read_only_fields = ('id', 'created_at', 'updated_at')


class UserThemeSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserTheme
        fields = ('id', 'font_family', 'primary_color', 'secondary_color',
                 'background_color', 'text_color', 'created_at', 'updated_at')
        read_only_fields = ('id', 'created_at', 'updated_at')


class ExpenseSerializer(serializers.ModelSerializer):
    class Meta:
        model = Expense
        fields = ('id', 'amount', 'type', 'description', 'category', 'date', 'created_at')
        read_only_fields = ('id', 'created_at')


class WeeklyBudgetSerializer(serializers.ModelSerializer):
    expenses = ExpenseSerializer(many=True, read_only=True)

    class Meta:
        model = WeeklyBudget
        fields = (
            'id', 'week_start', 'week_end', 'weekly_allowance',
            'daily_food_budget', 'transport_budget', 'data_connection_budget',
            'other_expenses_budget', 'total_debit', 'total_credit', 'net_amount',
            'savings_amount', 'savings_percentage', 'ai_recommendations',
            'pdf_generated', 'pdf_file', 'expenses', 'created_at', 'updated_at'
        )
        read_only_fields = (
            'id', 'total_debit', 'total_credit', 'net_amount',
            'savings_amount', 'savings_percentage', 'ai_recommendations',
            'pdf_generated', 'pdf_file', 'created_at', 'updated_at'
        )


class SiteSettingsSerializer(serializers.ModelSerializer):
    class Meta:
        model = SiteSettings
        fields = (
            'id', 'site_name', 'welcome_message', 'about_us',
            'contact_us', 'privacy_policy', 'welcome_image', 'ads', 'updated_at'
        )
        read_only_fields = ('id', 'updated_at')


class SuggestionSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)

    class Meta:
        model = Suggestion
        fields = ('id', 'user', 'title', 'description', 'status', 'created_at', 'updated_at')
        read_only_fields = ('id', 'user', 'status', 'created_at', 'updated_at')


class NotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notification
        fields = ('id', 'type', 'title', 'message', 'is_read', 'created_at')
        read_only_fields = ('id', 'created_at')


class UserProgressSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)

    class Meta:
        model = UserProgress
        fields = ('id', 'user', 'savings_achieved', 'savings_percentage', 'week_start', 'created_at')
        read_only_fields = ('id', 'created_at')

