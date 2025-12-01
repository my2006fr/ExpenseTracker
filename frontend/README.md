# Expense Tracker Frontend

A modern React frontend for the Expense Tracker application built with Vite, React Router, and Tailwind CSS.

## Features

- **User Authentication**: Login and registration with session management
- **Dashboard**: Overview of expenses, income, and savings with charts
- **Expense Tracking**: Add, edit, and delete debit/credit entries
- **Weekly Budget Management**: Create and manage weekly budgets with AI recommendations
- **PDF Generation**: Download weekly budget timetables as PDF
- **Theme Customization**: Customize UI colors and fonts
- **Notifications**: Real-time notifications for important updates
- **Suggestions**: Submit and view suggestions for site improvement
- **Admin Dashboard**: Manage users, site settings, and send progress ads
- **Responsive Design**: Mobile-friendly interface with sidebar navigation

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure API Endpoint

The API base URL is configured in `src/services/api.js`. By default, it's set to:
```javascript
const API_BASE_URL = 'http://localhost:8000/api';
```

If your backend runs on a different port, update this value.

### 3. Run Development Server

```bash
npm run dev
```

The application will be available at `http://localhost:5173`

### 4. Build for Production

```bash
npm run build
```

## Project Structure

```
frontend/
├── src/
│   ├── components/        # Reusable components
│   │   ├── Layout.jsx     # Main layout with sidebar
│   │   └── ProtectedRoute.jsx  # Route protection
│   ├── contexts/          # React contexts
│   │   ├── AuthContext.jsx    # Authentication state
│   │   └── ThemeContext.jsx   # Theme customization
│   ├── pages/            # Page components
│   │   ├── Login.jsx
│   │   ├── Register.jsx
│   │   ├── Dashboard.jsx
│   │   ├── Expenses.jsx
│   │   ├── Budgets.jsx
│   │   ├── BudgetDetail.jsx
│   │   ├── Profile.jsx
│   │   ├── Theme.jsx
│   │   ├── Notifications.jsx
│   │   ├── Suggestions.jsx
│   │   └── Admin.jsx
│   ├── services/         # API services
│   │   └── api.js        # Axios configuration and API calls
│   ├── App.jsx           # Main app component with routing
│   ├── main.jsx          # Entry point
│   └── index.css         # Global styles
├── package.json
└── vite.config.js
```

## Key Features Explained

### Authentication
- Session-based authentication using Django sessions
- Automatic redirect to login if not authenticated
- Protected routes for authenticated users only

### Theme Customization
- Users can customize:
  - Font family
  - Primary color
  - Secondary color
  - Background color
  - Text color
- Changes are applied immediately and saved to backend

### Expense Tracking
- Add expenses with type (debit/credit)
- Categorize expenses
- View expense history
- Edit and delete expenses

### Weekly Budgets
- Create weekly budgets with:
  - Weekly allowance
  - Daily food budget
  - Transport, data, and other expenses
- Automatic calculation of savings percentage
- AI recommendations from Gemini
- PDF generation for weekly timetable

### Admin Features
- View dashboard statistics
- Manage users (block/unblock)
- Update site settings
- Send progress ads to all users

## API Integration

All API calls are handled through `src/services/api.js` using Axios. The service includes:
- Automatic session cookie handling
- Error handling for blocked users
- Response interceptors

## Styling

The application uses Tailwind CSS for styling. Theme customization is applied via CSS variables defined in `index.css`.

## Dependencies

- **React 19**: UI library
- **React Router 7**: Routing
- **Axios**: HTTP client
- **Tailwind CSS 4**: Styling
- **Chart.js**: Charts for dashboard
- **React Icons**: Icon library

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Notes

- Ensure the backend is running before starting the frontend
- CORS is configured on the backend for `localhost:5173`
- Session cookies are used for authentication
- PDF downloads require the backend to generate PDFs

## Troubleshooting

### CORS Errors
- Ensure backend CORS settings include your frontend URL
- Check that `withCredentials: true` is set in axios config

### API Connection Issues
- Verify backend is running on `http://localhost:8000`
- Check browser console for specific error messages
- Ensure session cookies are enabled in browser

### Theme Not Applying
- Check browser console for CSS variable errors
- Verify theme data is loaded from backend
- Clear browser cache if needed
