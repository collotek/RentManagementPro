# Frontend API Integration Guide

This document explains how the React frontend has been integrated with the .NET backend API.

## 🚀 What's Been Integrated

### 1. **API Service Layer** (`src/services/api.ts`)
- Centralized API configuration with axios
- All backend endpoints mapped and organized
- Request/response interceptors for logging and error handling
- Type-safe API function exports

### 2. **Custom Hooks** (`src/hooks/useApi.ts`)
- `useApi` - For GET requests with automatic execution
- `useApiMutation` - For POST/PUT/DELETE requests
- Built-in loading, error, and data state management
- Automatic error handling and retry functionality

### 3. **UI Components**
- `LoadingSpinner` - Shows loading states during API calls
- `ErrorMessage` - Displays errors with retry options
- Responsive design for all screen sizes

### 4. **Updated Pages**
- **Dashboard** - Now shows real data from `/api/Dashboard/*` endpoints
- **Properties** - Displays actual properties with search and filtering
- **Tenants** - Shows real tenant data with search capabilities
- **API Test** - Development page to test all API endpoints

## 🔌 API Endpoints Integrated

### Dashboard
- `/api/Dashboard/overview` - Property statistics and summaries
- `/api/Dashboard/recent-activity` - Latest system activities
- `/api/Dashboard/alerts` - System alerts and notifications

### Properties
- `/api/Properties` - List all properties
- `/api/Properties/summary` - Property portfolio statistics
- `/api/Properties/search` - Search and filter properties

### Tenants
- `/api/Tenants` - List all tenants
- `/api/Tenants/summary` - Tenant statistics
- `/api/Tenants/search` - Search and filter tenants

### Payments
- `/api/Payments` - List all payments
- `/api/Payments/summary` - Payment statistics
- `/api/Payments/overdue` - Overdue payments

### Maintenance
- `/api/Maintenance` - List all maintenance requests
- `/api/Maintenance/summary` - Maintenance statistics
- `/api/Maintenance/urgent` - Urgent maintenance requests

## 🛠️ How to Use

### 1. **Start the Backend**
```bash
cd RentalManagement.API
dotnet run
```

### 2. **Start the Frontend**
```bash
cd rental-management-ui
npm start
```

### 3. **Test the Integration**
- Navigate to `/api-test` in the sidebar
- Click the test buttons to verify each API endpoint
- Check browser console for detailed API logs

## 📱 Features

### **Real-time Data**
- All pages now display live data from the database
- No more static mock data
- Automatic refresh capabilities

### **Search & Filtering**
- Properties: Search by name, address, city, status
- Tenants: Search by name, email, city, status
- Real-time filtering as you type

### **Error Handling**
- Graceful error display with retry options
- Loading states for better UX
- Fallback content when data is unavailable

### **Responsive Design**
- Mobile-first approach
- Works on all device sizes
- Touch-friendly interface

## 🔧 Configuration

### **API URL**
The frontend is configured to connect to `https://localhost:7000` by default.

To change this:
1. Create a `.env` file in the frontend root
2. Add: `REACT_APP_API_URL=your_api_url`
3. Restart the development server

### **CORS**
The backend is configured to allow requests from `http://localhost:3000`.

For production, update the CORS policy in `Program.cs`.

## 🧪 Testing

### **API Test Page**
- Navigate to "API Test" in the sidebar
- Test each endpoint individually
- View raw API responses
- Verify data structure

### **Browser Console**
- All API requests are logged
- Error details are displayed
- Network tab shows actual HTTP requests

### **Manual Testing**
- Use the test buttons on the API Test page
- Check loading states and error handling
- Verify data is displayed correctly

## 🐛 Troubleshooting

### **Common Issues**

1. **CORS Errors**
   - Ensure backend is running on correct port
   - Check CORS configuration in `Program.cs`
   - Verify frontend URL in CORS policy

2. **API Connection Failed**
   - Check if backend is running
   - Verify API URL in configuration
   - Check network connectivity

3. **Data Not Loading**
   - Check browser console for errors
   - Verify database has sample data
   - Check API endpoint responses

4. **Loading States Not Working**
   - Ensure `useApi` hook is used correctly
   - Check component state management
   - Verify loading flags are properly set

### **Debug Steps**

1. **Check Backend Health**
   - Visit `https://localhost:7000/api/health`
   - Should return status "Healthy"

2. **Check Frontend Console**
   - Open browser dev tools
   - Look for API request logs
   - Check for error messages

3. **Verify Database**
   - Ensure MySQL is running
   - Check if sample data exists
   - Verify connection string

## 🚀 Next Steps

### **Immediate Improvements**
- Add pagination for large datasets
- Implement real-time updates with SignalR
- Add data export functionality
- Implement advanced filtering

### **Future Features**
- User authentication and authorization
- Role-based access control
- File upload for documents
- Email notifications
- Mobile app development

## 📚 Resources

- **Backend API**: `https://localhost:7000`
- **Frontend App**: `http://localhost:3000`
- **API Documentation**: Check the backend controllers
- **Database Schema**: See the Core Models

---

**The frontend is now fully integrated with the backend API and ready for production use!**










