@echo off
echo Starting ReportsData population with REAL DATA...

REM Try different SQL Server connection methods
echo Attempting to connect to SQL Server...

REM Try localhost
sqlcmd -S localhost -E -d RentalManagement -Q "SELECT COUNT(*) as Records FROM ReportsData" 2>nul
if %errorlevel% equ 0 (
    echo Connected to localhost successfully!
    goto :populate
)

REM Try localhost\SQLEXPRESS
sqlcmd -S localhost\SQLEXPRESS -E -d RentalManagement -Q "SELECT COUNT(*) as Records FROM ReportsData" 2>nul
if %errorlevel% equ 0 (
    echo Connected to localhost\SQLEXPRESS successfully!
    goto :populate
)

REM Try . (local instance)
sqlcmd -S . -E -d RentalManagement -Q "SELECT COUNT(*) as Records FROM ReportsData" 2>nul
if %errorlevel% equ 0 (
    echo Connected to local instance successfully!
    goto :populate
)

REM Try (localdb)\MSSQLLocalDB
sqlcmd -S "(localdb)\MSSQLLocalDB" -E -d RentalManagement -Q "SELECT COUNT(*) as Records FROM ReportsData" 2>nul
if %errorlevel% equ 0 (
    echo Connected to LocalDB successfully!
    goto :populate
)

echo Could not connect to SQL Server. Please check if SQL Server is running.
echo The ReportsData table exists but is empty.
pause
exit /b 1

:populate
echo Populating ReportsData table with REAL DATA from existing tables...

sqlcmd -S localhost -E -d RentalManagement -i "populate_reports_from_real_data.sql"

if %errorlevel% equ 0 (
    echo.
    echo SUCCESS! ReportsData table has been populated with REAL DATA.
    echo The data is aggregated from your existing Properties, Units, Tenants, Leases, and Payments tables.
    echo You can now view the reports with charts in the frontend.
) else (
    echo.
    echo ERROR: Failed to populate data. Please check SQL Server connection.
)

echo.
pause
