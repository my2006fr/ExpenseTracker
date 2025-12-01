from django.contrib import admin
from .models import (
    UserProfile, UserTheme, Expense, WeeklyBudget,
    SiteSettings, Suggestion, Notification, UserProgress
)


@admin.register(UserProfile)
class UserProfileAdmin(admin.ModelAdmin):
    list_display = ('user', 'is_blocked', 'blocked_at', 'created_at')
    list_filter = ('is_blocked', 'created_at')
    search_fields = ('user__username', 'user__email')


@admin.register(UserTheme)
class UserThemeAdmin(admin.ModelAdmin):
    list_display = ('user', 'font_family', 'primary_color', 'updated_at')
    search_fields = ('user__username',)


@admin.register(Expense)
class ExpenseAdmin(admin.ModelAdmin):
    list_display = ('user', 'amount', 'type', 'category', 'date', 'created_at')
    list_filter = ('type', 'date', 'created_at')
    search_fields = ('user__username', 'description', 'category')
    date_hierarchy = 'date'


@admin.register(WeeklyBudget)
class WeeklyBudgetAdmin(admin.ModelAdmin):
    list_display = ('user', 'week_start', 'week_end', 'weekly_allowance', 'savings_percentage', 'created_at')
    list_filter = ('week_start', 'created_at')
    search_fields = ('user__username',)
    date_hierarchy = 'week_start'


@admin.register(SiteSettings)
class SiteSettingsAdmin(admin.ModelAdmin):
    list_display = ('site_name', 'updated_at')
    readonly_fields = ('updated_at',)


@admin.register(Suggestion)
class SuggestionAdmin(admin.ModelAdmin):
    list_display = ('user', 'title', 'status', 'created_at')
    list_filter = ('status', 'created_at')
    search_fields = ('user__username', 'title', 'description')
    readonly_fields = ('created_at', 'updated_at')


@admin.register(Notification)
class NotificationAdmin(admin.ModelAdmin):
    list_display = ('user', 'type', 'title', 'is_read', 'created_at')
    list_filter = ('type', 'is_read', 'created_at')
    search_fields = ('user__username', 'title', 'message')
    readonly_fields = ('created_at',)


@admin.register(UserProgress)
class UserProgressAdmin(admin.ModelAdmin):
    list_display = ('user', 'week_start', 'savings_achieved', 'savings_percentage', 'created_at')
    list_filter = ('week_start', 'created_at')
    search_fields = ('user__username',)
    date_hierarchy = 'week_start'
