from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register(r'expenses', views.ExpenseViewSet, basename='expense')
router.register(r'weekly-budgets', views.WeeklyBudgetViewSet, basename='weekly-budget')
router.register(r'suggestions', views.SuggestionViewSet, basename='suggestion')
router.register(r'notifications', views.NotificationViewSet, basename='notification')

urlpatterns = [
    # Authentication
    path('auth/register/', views.register, name='register'),
    path('auth/login/', views.login_view, name='login'),
    path('auth/logout/', views.logout_view, name='logout'),
    
    # User Profile
    path('profile/', views.profile, name='profile'),
    path('theme/', views.theme, name='theme'),
    
    # Site Settings (Public)
    path('site-settings/', views.public_site_settings, name='public-site-settings'),
    
    # Admin endpoints
    path('admin/site-settings/', views.site_settings, name='admin-site-settings'),
    path('admin/dashboard/', views.admin_dashboard, name='admin-dashboard'),
    path('admin/users/', views.user_list, name='admin-user-list'),
    path('admin/users/<int:user_id>/block/', views.block_user, name='admin-block-user'),
    path('admin/users/<int:user_id>/unblock/', views.unblock_user, name='admin-unblock-user'),
    path('admin/send-progress-ad/', views.send_progress_ad, name='admin-send-progress-ad'),
    
    # Router URLs
    path('', include(router.urls)),
]

