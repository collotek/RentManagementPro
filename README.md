# RentManager Pro

A comprehensive rental property management application built with React, .NET 9, and MySQL.

## 🏗️ Architecture

This project follows a clean architecture pattern with separate projects for:

- **Frontend**: React 18 + TypeScript + Tailwind CSS
- **Backend**: .NET 9 Web API + Entity Framework Core
- **Database**: MySQL with Code-First approach
- **Core Models**: Shared domain models and entities

## 🚀 Quick Start

### Prerequisites

- **.NET 9 SDK** - [Download here](https://dotnet.microsoft.com/download/dotnet/9.0)
- **Node.js 18+** - [Download here](https://nodejs.org/)
- **MySQL 8.0+** - [Download here](https://dev.mysql.com/downloads/mysql/)
- **Visual Studio 2022** or **VS Code** with C# extension

### Backend Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd RentManagerPro
   ```

2. **Configure Database Connection**
   - Update the connection string in `RentalManagement.API/appsettings.json`
   - Replace `your_password` with your actual MySQL password
   ```json
   {
     "ConnectionStrings": {
       "DefaultConnection": "Server=localhost;Database=RentalManagement;User=root;Password=your_password;"
     }
   }
   ```

3. **Create MySQL Database**
   ```sql
   CREATE DATABASE RentalManagement;
   ```

4. **Restore NuGet Packages**
   ```bash
   dotnet restore
   ```

5. **Run the Backend API**
   ```bash
   cd RentalManagement.API
   dotnet run
   ```

   The API will be available at `https://localhost:7000` (or the port shown in the console)

### Frontend Setup

1. **Navigate to the frontend directory**
   ```bash
   cd rental-management-ui
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm start
   ```

   The React app will be available at `http://localhost:3000`

## 📊 Database Schema

The application includes the following core entities:

- **Properties**: Real estate properties with units
- **Units**: Individual rental units within properties
- **Tenants**: People who rent units
- **Leases**: Rental agreements between tenants and units
- **Payments**: Rent and other payments
- **Maintenance Requests**: Property maintenance tracking

## 🔌 API Endpoints

### Properties
- `GET /api/Properties` - List all properties
- `GET /api/Properties/{id}` - Get property details
- `GET /api/Properties/summary` - Get property statistics
- `GET /api/Properties/search` - Search properties
- `POST /api/Properties` - Create new property
- `PUT /api/Properties/{id}` - Update property
- `DELETE /api/Properties/{id}` - Delete property

### Tenants
- `GET /api/Tenants` - List all tenants
- `GET /api/Tenants/{id}` - Get tenant details
- `GET /api/Tenants/summary` - Get tenant statistics
- `GET /api/Tenants/search` - Search tenants
- `POST /api/Tenants` - Create new tenant
- `PUT /api/Tenants/{id}` - Update tenant
- `DELETE /api/Tenants/{id}` - Delete tenant

### Payments
- `GET /api/Payments` - List all payments
- `GET /api/Payments/{id}` - Get payment details
- `GET /api/Payments/summary` - Get payment statistics
- `GET /api/Payments/overdue` - Get overdue payments
- `GET /api/Payments/monthly/{year}/{month}` - Get monthly payments
- `POST /api/Payments` - Create new payment
- `PUT /api/Payments/{id}` - Update payment
- `DELETE /api/Payments/{id}` - Delete payment

### Maintenance
- `GET /api/Maintenance` - List all maintenance requests
- `GET /api/Maintenance/{id}` - Get maintenance request details
- `GET /api/Maintenance/summary` - Get maintenance statistics
- `GET /api/Maintenance/urgent` - Get urgent maintenance requests
- `POST /api/Maintenance` - Create new maintenance request
- `PUT /api/Maintenance/{id}` - Update maintenance request
- `DELETE /api/Maintenance/{id}` - Delete maintenance request

### Dashboard
- `GET /api/Dashboard/overview` - Get dashboard overview
- `GET /api/Dashboard/recent-activity` - Get recent activity
- `GET /api/Dashboard/monthly-revenue` - Get monthly revenue data
- `GET /api/Dashboard/property-performance` - Get property performance
- `GET /api/Dashboard/maintenance-summary` - Get maintenance summary
- `GET /api/Dashboard/tenant-summary` - Get tenant summary
- `GET /api/Dashboard/alerts` - Get system alerts

## 🎨 Frontend Features

- **Responsive Design**: Mobile-first approach with Tailwind CSS
- **Modern UI**: Clean, professional interface with Heroicons
- **Real-time Updates**: Live data from the backend API
- **Search & Filter**: Advanced search and filtering capabilities
- **Dashboard Analytics**: Comprehensive property management insights
- **Mobile Friendly**: Optimized for all device sizes

## 🛠️ Development

### Backend Development

- **Entity Framework Migrations**: Use `dotnet ef` commands for database changes
- **API Testing**: Use the included `RentalManagement.API.http` file for testing endpoints
- **Logging**: Built-in logging with configurable levels

### Frontend Development

- **Hot Reload**: Automatic browser refresh on code changes
- **TypeScript**: Full type safety and IntelliSense support
- **Component Library**: Reusable UI components with consistent styling

## 📁 Project Structure

```
RentManagerPro/
├── RentalManagement.API/          # Web API project
│   ├── Controllers/               # API controllers
│   ├── Program.cs                 # Application entry point
│   └── appsettings.json          # Configuration
├── RentalManagement.Core/         # Domain models
│   └── Models/                    # Entity models
├── RentalManagement.Data/         # Data access layer
│   ├── RentalManagementContext.cs # EF Core context
│   └── DataSeeder.cs             # Sample data seeder
├── rental-management-ui/          # React frontend
│   ├── src/
│   │   ├── components/           # Reusable components
│   │   ├── pages/                # Page components
│   │   └── App.tsx               # Main application
│   └── package.json              # Frontend dependencies
└── RentalManagement.sln           # Solution file
```

## 🧪 Testing

### API Testing
- Use the included HTTP file for testing endpoints
- Test with tools like Postman or Insomnia
- Verify CORS configuration for frontend integration

### Frontend Testing
- Run `npm test` for unit tests
- Use browser dev tools for debugging
- Test responsive design across different screen sizes

## 🚀 Deployment

### Backend Deployment
- Publish to Azure App Service, AWS, or on-premises
- Configure production database connection
- Set up proper CORS policies for production domains

### Frontend Deployment
- Build with `npm run build`
- Deploy to static hosting (Netlify, Vercel, Azure Static Web Apps)
- Configure API endpoint URLs for production

## 🔒 Security Considerations

- **Input Validation**: All API endpoints validate input data
- **SQL Injection Protection**: Entity Framework Core prevents SQL injection
- **CORS Configuration**: Properly configured for production use
- **Data Validation**: Model validation with Data Annotations

## 📈 Performance

- **Database Indexing**: Proper indexes on frequently queried fields
- **Eager Loading**: Strategic use of Include() for related data
- **Pagination**: Support for large datasets
- **Caching**: Consider implementing Redis for frequently accessed data

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Check the documentation
- Review the API endpoints

## 🔄 Updates

Stay updated with the latest changes:
- Watch the repository for updates
- Check the releases page
- Follow the development roadmap

---

**Built with ❤️ using modern web technologies**
