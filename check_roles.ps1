# Check existing roles
Write-Host "Checking existing roles..." -ForegroundColor Green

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
    
    # Get current roles
    $rolesResponse = Invoke-RestMethod -Uri "http://localhost:5006/api/settings/roles" -Method GET -Headers $headers
    Write-Host "Found roles:" -ForegroundColor Green
    foreach ($role in $rolesResponse.data) {
        Write-Host "  - $($role.name) (ID: $($role.id), Active: $($role.isActive))" -ForegroundColor Cyan
    }
    
} catch {
    Write-Host "ERROR: $($_.Exception.Message)" -ForegroundColor Red
}



