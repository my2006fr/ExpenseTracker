import google.generativeai as genai
from django.conf import settings
from reportlab.lib import colors
from reportlab.lib.pagesizes import letter
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
import os
from .models import Expense


def generate_ai_recommendations(budget):
    """Generate AI recommendations using Gemini"""
    if not settings.GEMINI_API_KEY:
        budget.ai_recommendations = "AI recommendations unavailable. Please configure GEMINI_API_KEY."
        budget.save()
        return
    
    try:
        genai.configure(api_key=settings.GEMINI_API_KEY)
        model = genai.GenerativeModel('gemini-pro')
        
        # Get expenses for the week
        expenses = Expense.objects.filter(
            user=budget.user,
            date__gte=budget.week_start,
            date__lte=budget.week_end
        )
        
        expense_summary = []
        for exp in expenses:
            expense_summary.append(f"{exp.type}: {exp.amount} - {exp.description}")
        
        prompt = f"""
        Analyze the following weekly budget and expenses for a user:
        
        Weekly Allowance: {budget.weekly_allowance}
        Daily Food Budget: {budget.daily_food_budget}
        Transport Budget: {budget.transport_budget}
        Data Connection Budget: {budget.data_connection_budget}
        Other Expenses Budget: {budget.other_expenses_budget}
        
        Total Income (Debit): {budget.total_debit}
        Total Expenses (Credit): {budget.total_credit}
        Net Amount: {budget.net_amount}
        Savings: {budget.savings_amount} ({budget.savings_percentage}%)
        
        Expenses:
        {chr(10).join(expense_summary) if expense_summary else 'No expenses recorded'}
        
        Provide specific, actionable recommendations to:
        1. Minimize losses and maximize gains
        2. Improve savings percentage
        3. Optimize spending across categories
        4. Suggest areas where spending can be reduced
        
        Format your response as clear, numbered recommendations.
        """
        
        response = model.generate_content(prompt)
        budget.ai_recommendations = response.text
        budget.save()
    except Exception as e:
        budget.ai_recommendations = f"Error generating recommendations: {str(e)}"
        budget.save()


def check_savings_threshold(budget):
    """Check if savings are at least 20% and propose adjustments"""
    target_savings_percentage = 20
    total_allocated = (
        (budget.daily_food_budget * 7) +
        budget.transport_budget +
        budget.data_connection_budget +
        budget.other_expenses_budget
    )
    
    remaining = budget.weekly_allowance - total_allocated
    savings_percentage = (remaining / budget.weekly_allowance * 100) if budget.weekly_allowance > 0 else 0
    
    if savings_percentage < target_savings_percentage:
        # Calculate how much needs to be reduced
        target_savings = budget.weekly_allowance * (target_savings_percentage / 100)
        excess = total_allocated - (budget.weekly_allowance - target_savings)
        
        recommendations = []
        if budget.daily_food_budget > 0:
            food_reduction = min(excess * 0.4, budget.daily_food_budget * 7 * 0.2)
            recommendations.append(f"Reduce daily food budget by {food_reduction / 7:.2f} per day")
        
        if budget.transport_budget > 0:
            transport_reduction = min(excess * 0.3, budget.transport_budget * 0.3)
            recommendations.append(f"Reduce transport budget by {transport_reduction:.2f}")
        
        if budget.other_expenses_budget > 0:
            other_reduction = min(excess * 0.3, budget.other_expenses_budget * 0.3)
            recommendations.append(f"Reduce other expenses by {other_reduction:.2f}")
        
        if recommendations:
            budget.ai_recommendations += f"\n\n⚠️ Savings below 20% threshold. Recommendations:\n" + "\n".join(f"- {r}" for r in recommendations)
            budget.save()


def create_weekly_pdf(budget):
    """Create PDF timetable for weekly budget"""
    try:
        filename = f'weekly_budget_{budget.user.id}_{budget.week_start}.pdf'
        filepath = os.path.join(settings.MEDIA_ROOT, 'pdfs', filename)
        os.makedirs(os.path.dirname(filepath), exist_ok=True)
        
        doc = SimpleDocTemplate(filepath, pagesize=letter)
        story = []
        styles = getSampleStyleSheet()
        
        # Title
        title_style = ParagraphStyle(
            'CustomTitle',
            parent=styles['Heading1'],
            fontSize=24,
            textColor=colors.HexColor('#007bff'),
            spaceAfter=30,
        )
        story.append(Paragraph(f"Weekly Budget Plan - {budget.week_start}", title_style))
        story.append(Spacer(1, 0.2*inch))
        
        # Budget Summary
        story.append(Paragraph("Budget Summary", styles['Heading2']))
        budget_data = [
            ['Item', 'Amount'],
            ['Weekly Allowance', f'${budget.weekly_allowance:.2f}'],
            ['Daily Food Budget', f'${budget.daily_food_budget:.2f}'],
            ['Weekly Food Total', f'${budget.daily_food_budget * 7:.2f}'],
            ['Transport', f'${budget.transport_budget:.2f}'],
            ['Data Connection', f'${budget.data_connection_budget:.2f}'],
            ['Other Expenses', f'${budget.other_expenses_budget:.2f}'],
            ['Total Allocated', f'${(budget.daily_food_budget * 7) + budget.transport_budget + budget.data_connection_budget + budget.other_expenses_budget:.2f}'],
            ['Savings', f'${budget.savings_amount:.2f} ({budget.savings_percentage:.1f}%)'],
        ]
        
        budget_table = Table(budget_data)
        budget_table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.grey),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
            ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
            ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
            ('FONTSIZE', (0, 0), (-1, 0), 14),
            ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
            ('BACKGROUND', (0, 1), (-1, -1), colors.beige),
            ('GRID', (0, 0), (-1, -1), 1, colors.black),
        ]))
        story.append(budget_table)
        story.append(Spacer(1, 0.3*inch))
        
        # Daily Breakdown
        story.append(Paragraph("Daily Breakdown", styles['Heading2']))
        daily_data = [['Day', 'Food Budget', 'Notes']]
        days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
        for day in days:
            daily_data.append([day, f'${budget.daily_food_budget:.2f}', ''])
        
        daily_table = Table(daily_data)
        daily_table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.grey),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
            ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
            ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
            ('GRID', (0, 0), (-1, -1), 1, colors.black),
        ]))
        story.append(daily_table)
        story.append(Spacer(1, 0.3*inch))
        
        # AI Recommendations
        if budget.ai_recommendations:
            story.append(Paragraph("AI Recommendations", styles['Heading2']))
            story.append(Paragraph(budget.ai_recommendations, styles['Normal']))
        
        doc.build(story)
        return filepath
    except Exception as e:
        print(f"Error creating PDF: {e}")
        return None

