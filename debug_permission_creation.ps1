# Debug permission creation and role creation
Write-Host "Debugging permission and role creation..." -ForegroundColor Green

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
    
    # Get all permissions
    Write-Host "1. Getting all permissions..." -ForegroundColor Yellow
    $permsResponse = Invoke-RestMethod -Uri "http://localhost:5006/api/settings/permissions" -Method GET -Headers $headers
    Write-Host "Found $($permsResponse.data.Count) permissions" -ForegroundColor Green
    
    if ($permsResponse.data.Count -gt 0) {
        Write-Host "Existing permissions:" -ForegroundColor Cyan
        foreach ($perm in $permsResponse.data) {
            Write-Host "  - $($perm.name) ($($perm.module):$($perm.action)) ID: $($perm.id)" -ForegroundColor Cyan
        }
    }
    
    # Try to create a simple permission
    Write-Host "2. Creating a test permission..." -ForegroundColor Yellow
    $permBody = @{
        name = "test.permission"
        description = "Test permission"
        module = "test"
        action = "view"
    } | ConvertTo-Json
    
    try {
        $permResponse = Invoke-RestMethod -Uri "http://localhost:5006/api/settings/permissions" -Method POST -Body $permBody -Headers $headers
        Write-Host "Created test permission with ID: $($permResponse.data.id)" -ForegroundColor Green
    } catch {
        Write-Host "Error creating permission: $($_.Exception.Message)" -ForegroundColor Red
        if ($_.Exception.Response) {
            $reader = New-Object System.IO.StreamReader($_.Exception.Response.GetResponseStream())
            $responseBody = $reader.ReadToEnd()
            Write-Host "Response body: $responseBody" -ForegroundColor Red
        }
    }
    
    # Try to create a simple role
    Write-Host "3. Creating a test role..." -ForegroundColor Yellow
    $roleBody = @{
        name = "TestRole"
        description = "Test role"
        priority = 50
        permissionIds = @()
    } | ConvertTo-Json
    
    try {
        $roleResponse = Invoke-RestMethod -Uri "http://localhost:5006/api/settings/roles" -Method POST -Body $roleBody -Headers $headers
        Write-Host "Created test role with ID: $($roleResponse.data.id)" -ForegroundColor Green
    } catch {
        Write-Host "Error creating role: $($_.Exception.Message)" -ForegroundColor Red
        if ($_.Exception.Response) {
            $reader = New-Object System.IO.StreamReader($_.Exception.Response.GetResponseStream())
            $responseBody = $reader.ReadToEnd()
            Write-Host "Response body: $responseBody" -ForegroundColor Red
        }
    }
    
} catch {
    Write-Host "ERROR: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`nDebug completed!" -ForegroundColor Green



