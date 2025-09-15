Write-Host "Starting RentManager Pro Backend..." -ForegroundColor Green
Write-Host ""
Write-Host "Make sure you have:" -ForegroundColor Yellow
Write-Host "1. .NET 9 SDK installed" -ForegroundColor Yellow
Write-Host "2. MySQL running" -ForegroundColor Yellow
Write-Host "3. Updated connection string in appsettings.json" -ForegroundColor Yellow
Write-Host ""

$continue = Read-Host "Press Enter to continue or 'q' to quit"
if ($continue -eq 'q') { exit }

Set-Location RentalManagement.API
Write-Host ""
Write-Host "Restoring NuGet packages..." -ForegroundColor Cyan
dotnet restore

Write-Host ""
Write-Host "Starting the API..." -ForegroundColor Cyan
dotnet run

Read-Host "Press Enter to exit"










