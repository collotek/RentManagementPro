# RentManager Pro - Setup Guide

This guide will walk you through setting up the complete RentManager Pro application, including the backend API, database, and frontend.

## 🎯 Prerequisites

Before you begin, ensure you have the following installed:

### Required Software
- **[.NET 9 SDK](https://dotnet.microsoft.com/download/dotnet/9.0)** - Latest version
- **[Node.js 18+](https://nodejs.org/)** - LTS version recommended
- **[MySQL 8.0+](https://dev.mysql.com/downloads/mysql/)** - Community edition
- **Git** - For cloning the repository

### Development Tools (Choose One)
- **[Visual Studio 2022](https://visualstudio.microsoft.com/)** - Community edition is free
- **[VS Code](https://code.visualstudio.com/)** - Free, lightweight editor
  - Install the C# extension for .NET development
  - Install the MySQL extension for database management

## 🚀 Step-by-Step Setup

### Step 1: Clone the Repository

```bash
git clone <your-repository-url>
cd RentManagerPro
```

### Step 2: Database Setup

1. **Start MySQL Service**
   - Windows: Start MySQL service from Services
   - macOS: `brew services start mysql`
   - Linux: `sudo systemctl start mysql`

2. **Create Database**
   ```bash
   mysql -u root -p
   ```
   
   In MySQL console:
   ```sql
   CREATE DATABASE RentalManagement;
   EXIT;
   ```

   Or run the provided script:
   ```bash
   mysql -u root -p < setup-database.sql
   ```

3. **Verify Database Creation**
   ```bash
   mysql -u root -p -e "SHOW DATABASES;"
   ```

### Step 3: Backend Configuration

1. **Update Connection String**
   - Open `RentalManagement.API/appsettings.json`
   - Update the connection string with your MySQL credentials:
   ```json
   {
     "ConnectionStrings": {
       "DefaultConnection": "Server=localhost;Database=RentalManagement;User=root;Password=YOUR_PASSWORD;"
     }
   }
   ```

2. **Test Database Connection**
   ```bash
   cd RentalManagement.API
   dotnet restore
   dotnet run
   ```

   The API should start and create the database tables automatically.

3. **Verify API is Running**
   - Open browser to `https://localhost:7000/api/health`
   - You should see a JSON response with status "Healthy"

### Step 4: Frontend Setup

1. **Install Dependencies**
   ```bash
   cd rental-management-ui
   npm install
   ```

2. **Start Development Server**
   ```bash
   npm start
   ```

3. **Verify Frontend is Running**
   - Open browser to `http://localhost:3000`
   - You should see the RentManager Pro dashboard

## 🔧 Configuration Options

### Environment Variables

You can set these environment variables for different configurations:

```bash
# Development
set ASPNETCORE_ENVIRONMENT=Development

# Production
set ASPNETCORE_ENVIRONMENT=Production
```

### Database Connection Options

The connection string supports various MySQL configurations:

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=localhost;Port=3306;Database=RentalManagement;User=root;Password=password;CharSet=utf8mb4;"
  }
}
```

### CORS Configuration

The API is configured to allow requests from `http://localhost:3000` (React dev server). For production, update the CORS policy in `Program.cs`.

## 🧪 Testing the Setup

### Backend API Tests

1. **Health Check**
   ```bash
   curl https://localhost:7000/api/health
   ```

2. **Properties Endpoint**
   ```bash
   curl https://localhost:7000/api/Properties
   ```

3. **Dashboard Overview**
   ```bash
   curl https://localhost:7000/api/Dashboard/overview
   ```

### Frontend Tests

1. **Dashboard Page** - Should display property statistics
2. **Properties Page** - Should show seeded property data
3. **Tenants Page** - Should display tenant information
4. **Navigation** - Sidebar should work and route between pages

## 🐛 Troubleshooting

### Common Issues

#### Database Connection Failed
- Verify MySQL service is running
- Check connection string in `appsettings.json`
- Ensure MySQL user has proper permissions
- Try connecting with MySQL client to verify credentials

#### API Won't Start
- Check if port 7000 is available
- Verify .NET 9 SDK is installed: `dotnet --version`
- Check for missing NuGet packages: `dotnet restore`
- Review error messages in console output

#### Frontend Won't Start
- Ensure Node.js 18+ is installed: `node --version`
- Check if port 3000 is available
- Clear npm cache: `npm cache clean --force`
- Delete `node_modules` and run `npm install` again

#### CORS Errors
- Verify API is running on correct port
- Check CORS configuration in `Program.cs`
- Ensure frontend is making requests to correct API URL

### Debug Mode

Enable detailed logging by updating `appsettings.json`:

```json
{
  "Logging": {
    "LogLevel": {
      "Default": "Debug",
      "Microsoft.AspNetCore": "Information"
    }
  }
}
```

### Database Debugging

Check if tables were created:

```sql
USE RentalManagement;
SHOW TABLES;
DESCRIBE Properties;
SELECT COUNT(*) FROM Properties;
```

## 📱 Mobile Testing

Test the responsive design:

1. **Chrome DevTools**
   - Press F12 and click the device icon
   - Test various screen sizes

2. **Real Devices**
   - Ensure your computer and device are on the same network
   - Use your computer's IP address instead of localhost

## 🚀 Production Deployment

### Backend Deployment

1. **Build the Application**
   ```bash
   dotnet publish -c Release -o ./publish
   ```

2. **Deploy to Hosting Service**
   - Azure App Service
   - AWS Elastic Beanstalk
   - DigitalOcean App Platform
   - On-premises server

### Frontend Deployment

1. **Build for Production**
   ```bash
   npm run build
   ```

2. **Deploy Static Files**
   - Netlify
   - Vercel
   - Azure Static Web Apps
   - AWS S3 + CloudFront

## 📚 Next Steps

After successful setup:

1. **Explore the API** - Use the provided HTTP file or Postman
2. **Customize the UI** - Modify colors, layout, and components
3. **Add Features** - Implement additional functionality
4. **Database Migrations** - Use Entity Framework migrations for schema changes
5. **Authentication** - Add user authentication and authorization
6. **Testing** - Write unit and integration tests

## 🆘 Getting Help

If you encounter issues:

1. **Check the logs** - Both backend and frontend provide detailed error messages
2. **Review this guide** - Ensure all steps were followed correctly
3. **Check prerequisites** - Verify all required software is installed
4. **Search issues** - Look for similar problems in the repository
5. **Create an issue** - Provide detailed error information and steps to reproduce

## 🎉 Success!

Once everything is running, you should have:

- ✅ Backend API running on `https://localhost:7000`
- ✅ Frontend app running on `http://localhost:3000`
- ✅ Database with sample data
- ✅ Working navigation between all pages
- ✅ API endpoints returning data

You're now ready to start building and customizing your rental management application!










