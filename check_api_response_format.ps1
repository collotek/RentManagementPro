# Check API response format
Write-Host "Checking API response format..." -ForegroundColor Green

# Login as Admin
$loginBody = @{
    email = "admin@rentmanager.com"
    password = "password123"
} | ConvertTo-Json

try {
    $loginResponse = Invoke-RestMethod -Uri "http://localhost:5006/api/auth/login" -Method POST -Body $loginBody -ContentType "application/json"
    $token = $loginResponse.accessToken
    
    $headers = @{
        "Authorization" = "Bearer $token"
        "Content-Type" = "application/json"
    }
    
    # Create a permission and check the full response
    Write-Host "1. Creating permission and checking response..." -ForegroundColor Yellow
    $permBody = @{
        name = "dashboard.view"
        description = "View dashboard"
        module = "dashboard"
        action = "view"
    } | ConvertTo-Json
    
    $permResponse = Invoke-RestMethod -Uri "http://localhost:5006/api/settings/permissions" -Method POST -Body $permBody -Headers $headers
    Write-Host "Permission response:" -ForegroundColor Green
    $permResponse | ConvertTo-Json -Depth 10 | Write-Host
    
    # Create a role and check the full response
    Write-Host "2. Creating role and checking response..." -ForegroundColor Yellow
    $roleBody = @{
        name = "PropertyManager"
        description = "Property Manager role"
        priority = 50
        permissionIds = @($permResponse.id)
    } | ConvertTo-Json
    
    $roleResponse = Invoke-RestMethod -Uri "http://localhost:5006/api/settings/roles" -Method POST -Body $roleBody -Headers $headers
    Write-Host "Role response:" -ForegroundColor Green
    $roleResponse | ConvertTo-Json -Depth 10 | Write-Host
    
} catch {
    Write-Host "ERROR: $($_.Exception.Message)" -ForegroundColor Red
    if ($_.Exception.Response) {
        $reader = New-Object System.IO.StreamReader($_.Exception.Response.GetResponseStream())
        $responseBody = $reader.ReadToEnd()
        Write-Host "Response body: $responseBody" -ForegroundColor Red
    }
}

Write-Host "`nCheck completed!" -ForegroundColor Green



