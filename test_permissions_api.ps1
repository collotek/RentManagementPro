# Test the permissions API
Write-Host "Testing Permissions API..." -ForegroundColor Green

# Test login as PropertyManager
Write-Host "`n1. Testing login as PropertyManager..." -ForegroundColor Yellow
$loginBody = @{
    email = "manager@rentmanager.com"
    password = "password123"
} | ConvertTo-Json

try {
    $loginResponse = Invoke-RestMethod -Uri "http://localhost:5006/api/Auth/login" -Method POST -Body $loginBody -ContentType "application/json"
    Write-Host "Login successful!" -ForegroundColor Green
    Write-Host "Response: $($loginResponse | ConvertTo-Json)" -ForegroundColor Cyan
    
    if (-not $loginResponse.accessToken) {
        Write-Host "No accessToken in response!" -ForegroundColor Red
        return
    }
    
    Write-Host "Token: $($loginResponse.accessToken.Substring(0, 20))..." -ForegroundColor Cyan
    
    # Test current user permissions
    Write-Host "`n2. Testing current user permissions..." -ForegroundColor Yellow
    $headers = @{
        "Authorization" = "Bearer $($loginResponse.accessToken)"
        "Content-Type" = "application/json"
    }
    
    $permissionsResponse = Invoke-RestMethod -Uri "http://localhost:5006/api/Settings/permissions/current-user" -Method GET -Headers $headers
    Write-Host "Permissions retrieved successfully!" -ForegroundColor Green
    Write-Host "Number of permissions: $($permissionsResponse.Count)" -ForegroundColor Cyan
    Write-Host "Permissions:" -ForegroundColor Cyan
    $permissionsResponse | ForEach-Object { Write-Host "  - $_" -ForegroundColor White }
    
} catch {
    Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red
    if ($_.Exception.Response) {
        $reader = New-Object System.IO.StreamReader($_.Exception.Response.GetResponseStream())
        $responseBody = $reader.ReadToEnd()
        Write-Host "Response: $responseBody" -ForegroundColor Red
    }
}

Write-Host "`nTest completed." -ForegroundColor Green
