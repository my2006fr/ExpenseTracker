# Expense Tracker Backend

A comprehensive Django REST API backend for tracking expenses, managing weekly budgets, and providing AI-powered financial recommendations.

## Features

- **User Authentication**: Registration, login, logout, and profile management
- **Expense Tracking**: Track debit (income) and credit (expenses) entries
- **Weekly Budget Management**: Set weekly allowances and budgets for different categories
- **AI Recommendations**: Integration with Google Gemini AI for personalized financial advice
- **Savings Calculator**: Automatically calculates savings and ensures 20% threshold
- **PDF Generation**: Generate weekly budget timetables as PDF files
- **Admin Dashboard**: Manage site settings, users, and send progress ads
- **User Blocking**: Admin can block/unblock users with notifications
- **Theme Customization**: Users can customize UI theme (colors, fonts)
- **Suggestions System**: Users can submit suggestions for site improvement
- **Notifications**: Real-time notifications for blocked accounts, ads, and progress updates

## Setup Instructions

### 1. Install Dependencies

```bash
pip install -r requirements.txt
```

### 2. Environment Variables

Create a `.env` file in the backend directory (or set environment variables):

```bash
GEMINI_API_KEY=your-gemini-api-key-here
SECRET_KEY=your-secret-key-here
DEBUG=True
```

To get a Gemini API key:
1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Create a new API key
3. Add it to your environment variables

### 3. Database Setup

```bash
python manage.py makemigrations
python manage.py migrate
```

### 4. Create Superuser

```bash
python manage.py createsuperuser
```

This will allow you to access the Django admin panel and use admin API endpoints.

### 5. Run Development Server

```bash
python manage.py runserver
```

The API will be available at `http://localhost:8000/api/`

## API Endpoints

See [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) for complete API documentation.

### Quick Reference

- **Authentication**: `/api/auth/register/`, `/api/auth/login/`, `/api/auth/logout/`
- **Profile**: `/api/profile/`, `/api/theme/`
- **Expenses**: `/api/expenses/`
- **Weekly Budgets**: `/api/weekly-budgets/`
- **Suggestions**: `/api/suggestions/`
- **Notifications**: `/api/notifications/`
- **Admin**: `/api/admin/dashboard/`, `/api/admin/site-settings/`, etc.

## Project Structure

```
backend/
├── core/               # Django project settings
│   ├── settings.py    # Main settings file
│   ├── urls.py        # Root URL configuration
│   └── ...
├── expenses/          # Main app
│   ├── models.py      # Database models
│   ├── views.py       # API views
│   ├── serializers.py # DRF serializers
│   ├── urls.py        # App URL routes
│   ├── utils.py       # Helper functions (AI, PDF)
│   ├── signals.py     # Database signals
│   └── admin.py       # Django admin configuration
├── manage.py
├── requirements.txt
└── README.md
```

## Models

- **UserProfile**: Extended user profile with blocking functionality
- **UserTheme**: User UI theme preferences
- **Expense**: Debit/credit entries
- **WeeklyBudget**: Weekly budget planning and tracking
- **SiteSettings**: Site-wide settings (name, messages, ads, etc.)
- **Suggestion**: User suggestions for site improvement
- **Notification**: User notifications
- **UserProgress**: Track user savings progress for admin dashboard

## Key Features Explained

### Weekly Budget Calculation

When a weekly budget is created:
1. System calculates total debit (income) and credit (expenses) for the week
2. Calculates net amount and savings percentage
3. Checks if savings are at least 20% of allowance
4. If below 20%, suggests reductions in food, transport, or other expenses
5. Generates AI recommendations using Gemini

### AI Recommendations

The system uses Google Gemini AI to analyze:
- Weekly allowance and budget allocations
- Actual income and expenses
- Savings percentage
- Spending patterns

And provides actionable recommendations to:
- Minimize losses and maximize gains
- Improve savings percentage
- Optimize spending across categories

### PDF Generation

Weekly budgets can be exported as PDFs containing:
- Budget summary with all allocations
- Daily breakdown for the week
- AI recommendations
- Savings information

### Admin Features

Admins can:
- Manage site settings (name, welcome message, about us, etc.)
- View dashboard with user statistics
- Block/unblock users (users receive notifications)
- Send best progress as ads to all users
- View and manage user suggestions

## Testing

To test the API, you can use:

1. **Django Admin Panel**: `http://localhost:8000/admin/`
2. **API Browser**: Use Django REST Framework's browsable API
3. **Postman/Insomnia**: Import the endpoints from API_DOCUMENTATION.md
4. **Frontend Integration**: Connect your React frontend to these endpoints

## Notes

- All authenticated endpoints require session authentication (login first)
- Blocked users cannot access any endpoints except login
- Media files (PDFs, images) are stored in `media/` directory
- CORS is configured for `localhost:5173` (Vite default port)

## Troubleshooting

### Gemini AI not working
- Ensure `GEMINI_API_KEY` is set in environment variables
- Check API key is valid and has proper permissions

### PDF generation fails
- Ensure `media/pdfs/` directory exists and is writable
- Check ReportLab is properly installed

### CORS errors
- Update `CORS_ALLOWED_ORIGINS` in `settings.py` with your frontend URL

## License

This project is part of the Expense Tracker application.

