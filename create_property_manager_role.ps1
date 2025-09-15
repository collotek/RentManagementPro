# Create PropertyManager role and test permission saving
Write-Host "Creating PropertyManager role and testing permission saving..." -ForegroundColor Green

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
    
    # Get all permissions first
    Write-Host "1. Getting all permissions..." -ForegroundColor Yellow
    $permsResponse = Invoke-RestMethod -Uri "http://localhost:5006/api/settings/permissions" -Method GET -Headers $headers
    Write-Host "Found $($permsResponse.data.Count) permissions" -ForegroundColor Green
    
    # Find specific permissions
    $dashboardView = $permsResponse.data | Where-Object { $_.module -eq "dashboard" -and $_.action -eq "view" }
    $propertiesView = $permsResponse.data | Where-Object { $_.module -eq "properties" -and $_.action -eq "view" }
    $propertiesCreate = $permsResponse.data | Where-Object { $_.module -eq "properties" -and $_.action -eq "create" }
    
    if (-not $dashboardView) {
        Write-Host "2. Creating dashboard:view permission..." -ForegroundColor Yellow
        $permBody = @{
            name = "dashboard.view"
            description = "View dashboard"
            module = "dashboard"
            action = "view"
        } | ConvertTo-Json
        $dashboardView = Invoke-RestMethod -Uri "http://localhost:5006/api/settings/permissions" -Method POST -Body $permBody -Headers $headers
        Write-Host "Created dashboard:view permission with ID: $($dashboardView.data.id)" -ForegroundColor Green
    }
    
    if (-not $propertiesView) {
        Write-Host "3. Creating properties:view permission..." -ForegroundColor Yellow
        $permBody = @{
            name = "properties.view"
            description = "View properties"
            module = "properties"
            action = "view"
        } | ConvertTo-Json
        $propertiesView = Invoke-RestMethod -Uri "http://localhost:5006/api/settings/permissions" -Method POST -Body $permBody -Headers $headers
        Write-Host "Created properties:view permission with ID: $($propertiesView.data.id)" -ForegroundColor Green
    }
    
    if (-not $propertiesCreate) {
        Write-Host "4. Creating properties:create permission..." -ForegroundColor Yellow
        $permBody = @{
            name = "properties.create"
            description = "Create properties"
            module = "properties"
            action = "create"
        } | ConvertTo-Json
        $propertiesCreate = Invoke-RestMethod -Uri "http://localhost:5006/api/settings/permissions" -Method POST -Body $permBody -Headers $headers
        Write-Host "Created properties:create permission with ID: $($propertiesCreate.data.id)" -ForegroundColor Green
    }
    
    # Create PropertyManager role
    Write-Host "5. Creating PropertyManager role..." -ForegroundColor Yellow
    $roleBody = @{
        name = "PropertyManager"
        description = "Property Manager role with limited permissions"
        priority = 50
        permissionIds = @($dashboardView.data.id, $propertiesView.data.id, $propertiesCreate.data.id)
    } | ConvertTo-Json
    
    $roleResponse = Invoke-RestMethod -Uri "http://localhost:5006/api/settings/roles" -Method POST -Body $roleBody -Headers $headers
    Write-Host "Created PropertyManager role with ID: $($roleResponse.data.id)" -ForegroundColor Green
    
    # Test updating the role
    Write-Host "6. Testing role update..." -ForegroundColor Yellow
    $updateBody = @{
        description = "Updated Property Manager role"
        isActive = $true
        priority = 50
        permissionIds = @($dashboardView.data.id, $propertiesView.data.id)
    } | ConvertTo-Json
    
    $updateResponse = Invoke-RestMethod -Uri "http://localhost:5006/api/settings/roles/$($roleResponse.data.id)" -Method PUT -Body $updateBody -Headers $headers
    Write-Host "Updated PropertyManager role successfully!" -ForegroundColor Green
    Write-Host "Role now has $($updateResponse.data.permissions.Count) permissions:" -ForegroundColor Green
    foreach ($perm in $updateResponse.data.permissions) {
        Write-Host "  - $($perm.module):$($perm.action)" -ForegroundColor Cyan
    }
    
} catch {
    Write-Host "ERROR: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "Response: $($_.Exception.Response)" -ForegroundColor Red
}

Write-Host "`nTest completed!" -ForegroundColor Green



