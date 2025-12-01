# Expense Tracker API Documentation

## Base URL
```
http://localhost:8000/api/
```

## Authentication Endpoints

### Register
- **POST** `/auth/register/`
- **Body:**
  ```json
  {
    "username": "user123",
    "email": "user@example.com",
    "password": "password123",
    "password_confirm": "password123",
    "first_name": "John",
    "last_name": "Doe"
  }
  ```

### Login
- **POST** `/auth/login/`
- **Body:**
  ```json
  {
    "username": "user123",
    "password": "password123"
  }
  ```

### Logout
- **POST** `/auth/logout/`
- **Requires:** Authentication

## User Profile

### Get/Update Profile
- **GET** `/profile/` - Get current user profile
- **PUT** `/profile/` - Update profile
- **Requires:** Authentication

### Get/Update Theme
- **GET** `/theme/` - Get user theme settings
- **PUT** `/theme/` - Update theme
- **Body:**
  ```json
  {
    "font_family": "Arial",
    "primary_color": "#007bff",
    "secondary_color": "#6c757d",
    "background_color": "#ffffff",
    "text_color": "#000000"
  }
  ```
- **Requires:** Authentication

## Expenses

### List/Create Expenses
- **GET** `/expenses/` - List all expenses
- **POST** `/expenses/` - Create expense
- **Body:**
  ```json
  {
    "amount": "100.00",
    "type": "credit",
    "description": "Grocery shopping",
    "category": "Food",
    "date": "2024-01-15"
  }
  ```
- **Requires:** Authentication

### Expense Details
- **GET** `/expenses/{id}/` - Get expense
- **PUT** `/expenses/{id}/` - Update expense
- **DELETE** `/expenses/{id}/` - Delete expense
- **Requires:** Authentication

## Weekly Budgets

### List/Create Weekly Budgets
- **GET** `/weekly-budgets/` - List all weekly budgets
- **POST** `/weekly-budgets/` - Create weekly budget
- **Body:**
  ```json
  {
    "week_start": "2024-01-15",
    "week_end": "2024-01-21",
    "weekly_allowance": "500.00",
    "daily_food_budget": "20.00",
    "transport_budget": "50.00",
    "data_connection_budget": "30.00",
    "other_expenses_budget": "100.00"
  }
  ```
- **Requires:** Authentication

### Budget Actions
- **GET** `/weekly-budgets/{id}/` - Get budget details
- **PUT** `/weekly-budgets/{id}/` - Update budget
- **DELETE** `/weekly-budgets/{id}/` - Delete budget
- **POST** `/weekly-budgets/{id}/calculate/` - Recalculate metrics
- **POST** `/weekly-budgets/{id}/generate_pdf/` - Generate PDF timetable
- **Requires:** Authentication

## Suggestions

### List/Create Suggestions
- **GET** `/suggestions/` - List suggestions (user's own or all if admin)
- **POST** `/suggestions/` - Create suggestion
- **Body:**
  ```json
  {
    "title": "Feature Request",
    "description": "Add dark mode support"
  }
  ```
- **Requires:** Authentication

### Suggestion Details
- **GET** `/suggestions/{id}/` - Get suggestion
- **PUT** `/suggestions/{id}/` - Update suggestion (admin only)
- **DELETE** `/suggestions/{id}/` - Delete suggestion
- **Requires:** Authentication

## Notifications

### List Notifications
- **GET** `/notifications/` - List user notifications
- **Requires:** Authentication

### Notification Actions
- **GET** `/notifications/{id}/` - Get notification
- **POST** `/notifications/{id}/mark_read/` - Mark as read
- **Requires:** Authentication

## Site Settings (Public)

### Get Site Settings
- **GET** `/site-settings/` - Get public site settings
- **No authentication required**

## Admin Endpoints

### Site Settings Management
- **GET** `/admin/site-settings/` - Get site settings
- **PUT** `/admin/site-settings/` - Update site settings
- **Requires:** Admin authentication

### Dashboard
- **GET** `/admin/dashboard/` - Get dashboard statistics
- **Requires:** Admin authentication

### User Management
- **GET** `/admin/users/` - List all users
- **POST** `/admin/users/{user_id}/block/` - Block user
- **POST** `/admin/users/{user_id}/unblock/` - Unblock user
- **Requires:** Admin authentication

### Send Progress Ad
- **POST** `/admin/send-progress-ad/` - Send best progress as ad to all users
- **Requires:** Admin authentication

## Notes

1. All authenticated endpoints require session authentication (login first)
2. Blocked users cannot access any endpoints except login
3. Weekly budgets automatically calculate metrics and generate AI recommendations
4. PDF generation creates a weekly timetable based on budget data
5. Savings threshold is 20% - system will suggest reductions if below threshold
6. Gemini AI API key must be set in environment variable `GEMINI_API_KEY`

## Setup Instructions

1. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

2. Set environment variables:
   ```bash
   export GEMINI_API_KEY=your-api-key-here
   ```

3. Run migrations:
   ```bash
   python manage.py makemigrations
   python manage.py migrate
   ```

4. Create superuser:
   ```bash
   python manage.py createsuperuser
   ```

5. Run server:
   ```bash
   python manage.py runserver
   ```

