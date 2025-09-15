# PowerShell script to start the API server
Write-Host "Starting Rental Management API Server..." -ForegroundColor Green

# Change to API directory
Set-Location -Path "RentalManagement.API"

# Start the API server
Write-Host "Running: dotnet run --urls 'https://localhost:7001;http://localhost:5001'" -ForegroundColor Yellow
dotnet run --urls "https://localhost:7001;http://localhost:5001"

