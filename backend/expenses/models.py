from django.db import models
from django.contrib.auth.models import User
from django.utils import timezone
from datetime import datetime, timedelta
import json


class UserProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile')
    is_blocked = models.BooleanField(default=False)
    blocked_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.user.username} Profile"


class UserTheme(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='theme')
    font_family = models.CharField(max_length=100, default='Arial')
    primary_color = models.CharField(max_length=7, default='#007bff')
    secondary_color = models.CharField(max_length=7, default='#6c757d')
    background_color = models.CharField(max_length=7, default='#ffffff')
    text_color = models.CharField(max_length=7, default='#000000')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.user.username} Theme"


class Expense(models.Model):
    TYPE_CHOICES = [
        ('debit', 'Debit (Income)'),
        ('credit', 'Credit (Expense)'),
    ]

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='expenses')
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    type = models.CharField(max_length=10, choices=TYPE_CHOICES)
    description = models.TextField()
    category = models.CharField(max_length=100, blank=True)
    date = models.DateField(default=timezone.now)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-date', '-created_at']

    def __str__(self):
        return f"{self.user.username} - {self.type} - {self.amount}"


class WeeklyBudget(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='weekly_budgets')
    week_start = models.DateField()
    week_end = models.DateField()
    weekly_allowance = models.DecimalField(max_digits=10, decimal_places=2)
    daily_food_budget = models.DecimalField(max_digits=10, decimal_places=2)
    transport_budget = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    data_connection_budget = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    other_expenses_budget = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    total_debit = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    total_credit = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    net_amount = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    savings_amount = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    savings_percentage = models.DecimalField(max_digits=5, decimal_places=2, default=0)
    ai_recommendations = models.TextField(blank=True)
    pdf_generated = models.BooleanField(default=False)
    pdf_file = models.FileField(upload_to='pdfs/', null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-week_start']
        unique_together = ['user', 'week_start']

    def __str__(self):
        return f"{self.user.username} - Week {self.week_start}"

    def calculate_metrics(self):
        """Calculate weekly metrics"""
        week_expenses = Expense.objects.filter(
            user=self.user,
            date__gte=self.week_start,
            date__lte=self.week_end
        )
        
        self.total_debit = sum(
            exp.amount for exp in week_expenses if exp.type == 'debit'
        ) or 0
        
        self.total_credit = sum(
            exp.amount for exp in week_expenses if exp.type == 'credit'
        ) or 0
        
        self.net_amount = self.total_debit - self.total_credit
        
        # Calculate total allocated budget
        total_allocated = (
            (self.daily_food_budget * 7) +
            self.transport_budget +
            self.data_connection_budget +
            self.other_expenses_budget
        )
        
        # Calculate remaining allowance
        remaining = self.weekly_allowance - total_allocated
        
        # Calculate savings percentage
        if self.weekly_allowance > 0:
            self.savings_percentage = (remaining / self.weekly_allowance) * 100
        else:
            self.savings_percentage = 0
        
        self.savings_amount = remaining
        self.save()


class SiteSettings(models.Model):
    site_name = models.CharField(max_length=200, default='Expense Tracker')
    welcome_message = models.TextField(default='Welcome to Expense Tracker!')
    about_us = models.TextField(blank=True)
    contact_us = models.TextField(blank=True)
    privacy_policy = models.TextField(blank=True)
    welcome_image = models.ImageField(upload_to='site_images/', null=True, blank=True)
    ads = models.JSONField(default=list, blank=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name_plural = 'Site Settings'

    def __str__(self):
        return 'Site Settings'

    @classmethod
    def get_settings(cls):
        settings, created = cls.objects.get_or_create(pk=1)
        return settings


class Suggestion(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('reviewed', 'Reviewed'),
        ('implemented', 'Implemented'),
        ('rejected', 'Rejected'),
    ]

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='suggestions')
    title = models.CharField(max_length=200)
    description = models.TextField()
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.user.username} - {self.title}"


class Notification(models.Model):
    TYPE_CHOICES = [
        ('blocked', 'Account Blocked'),
        ('ad', 'Advertisement'),
        ('progress', 'Progress Update'),
        ('system', 'System Notification'),
    ]

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='notifications', null=True, blank=True)
    type = models.CharField(max_length=20, choices=TYPE_CHOICES)
    title = models.CharField(max_length=200)
    message = models.TextField()
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.type} - {self.title}"


class UserProgress(models.Model):
    """Track user progress for admin dashboard"""
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='progress')
    weekly_budget = models.ForeignKey(WeeklyBudget, on_delete=models.CASCADE, related_name='progress')
    savings_achieved = models.DecimalField(max_digits=10, decimal_places=2)
    savings_percentage = models.DecimalField(max_digits=5, decimal_places=2)
    week_start = models.DateField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-week_start']
        unique_together = ['user', 'week_start']

    def __str__(self):
        return f"{self.user.username} - {self.week_start} - {self.savings_percentage}%"
