from django.db.models.signals import post_save
from django.dispatch import receiver
from .models import WeeklyBudget, UserProgress, Expense


@receiver(post_save, sender=WeeklyBudget)
def create_user_progress(sender, instance, created, **kwargs):
    """Create or update UserProgress when WeeklyBudget is saved"""
    UserProgress.objects.update_or_create(
        user=instance.user,
        week_start=instance.week_start,
        defaults={
            'weekly_budget': instance,
            'savings_achieved': instance.savings_amount,
            'savings_percentage': instance.savings_percentage,
        }
    )


@receiver(post_save, sender=Expense)
def update_weekly_budget_on_expense_change(sender, instance, created, **kwargs):
    """Recalculate weekly budget when expense is added/updated"""
    # Find the weekly budget for this expense
    weekly_budgets = WeeklyBudget.objects.filter(
        user=instance.user,
        week_start__lte=instance.date,
        week_end__gte=instance.date
    )
    
    for budget in weekly_budgets:
        budget.calculate_metrics()
        # Re-generate AI recommendations if budget has been set up
        if budget.weekly_allowance > 0:
            from .utils import generate_ai_recommendations, check_savings_threshold
            generate_ai_recommendations(budget)
            check_savings_threshold(budget)

