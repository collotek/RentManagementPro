@echo off
echo Starting RentManager Pro Backend...
echo.
echo Make sure you have:
echo 1. .NET 9 SDK installed
echo 2. MySQL running
echo 3. Updated connection string in appsettings.json
echo.
echo Press any key to continue...
pause >nul

cd RentalManagement.API
echo.
echo Restoring NuGet packages...
dotnet restore

echo.
echo Starting the API...
dotnet run

pause

