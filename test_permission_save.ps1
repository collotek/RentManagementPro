# Test Permission Saving
Write-Host "Testing Permission Saving..." -ForegroundColor Green

# Login as Admin
$loginBody = @{
    email = "admin@rentmanager.com"
    password = "password123"
} | ConvertTo-Json

try {
    Write-Host "1. Logging in as Admin..." -ForegroundColor Yellow
    $loginResponse = Invoke-RestMethod -Uri "http://localhost:5006/api/auth/login" -Method POST -Body $loginBody -ContentType "application/json"
    $token = $loginResponse.accessToken
    Write-Host "Login successful!" -ForegroundColor Green
    
    # Set headers for authenticated requests
    $headers = @{
        "Authorization" = "Bearer $token"
        "Content-Type" = "application/json"
    }
    
    # Get current roles
    Write-Host "2. Getting current roles..." -ForegroundColor Yellow
    $rolesResponse = Invoke-RestMethod -Uri "http://localhost:5006/api/settings/roles" -Method GET -Headers $headers
    Write-Host "Found roles: $($rolesResponse.data.Count)" -ForegroundColor Green
    
    # Find PropertyManager role
    $pmRole = $rolesResponse.data | Where-Object { $_.name -eq "PropertyManager" }
    if ($pmRole) {
        Write-Host "3. Found PropertyManager role with ID: $($pmRole.id)" -ForegroundColor Green
        
        # Get all permissions
        Write-Host "4. Getting all permissions..." -ForegroundColor Yellow
        $permsResponse = Invoke-RestMethod -Uri "http://localhost:5006/api/settings/permissions" -Method GET -Headers $headers
        Write-Host "Found permissions: $($permsResponse.data.Count)" -ForegroundColor Green
        
        # Find specific permissions for PropertyManager
        $dashboardView = $permsResponse.data | Where-Object { $_.module -eq "dashboard" -and $_.action -eq "view" }
        $propertiesView = $permsResponse.data | Where-Object { $_.module -eq "properties" -and $_.action -eq "view" }
        $propertiesCreate = $permsResponse.data | Where-Object { $_.module -eq "properties" -and $_.action -eq "create" }
        
        if ($dashboardView -and $propertiesView -and $propertiesCreate) {
            Write-Host "5. Found required permissions:" -ForegroundColor Green
            Write-Host "   - Dashboard View: ID $($dashboardView.id)" -ForegroundColor Cyan
            Write-Host "   - Properties View: ID $($propertiesView.id)" -ForegroundColor Cyan
            Write-Host "   - Properties Create: ID $($propertiesCreate.id)" -ForegroundColor Cyan
            
            # Update PropertyManager role with limited permissions
            $updateBody = @{
                description = "Property Manager role with limited permissions"
                isActive = $true
                priority = 50
                permissionIds = @($dashboardView.id, $propertiesView.id, $propertiesCreate.id)
            } | ConvertTo-Json
            
            Write-Host "6. Updating PropertyManager role..." -ForegroundColor Yellow
            $updateResponse = Invoke-RestMethod -Uri "http://localhost:5006/api/settings/roles/$($pmRole.id)" -Method PUT -Body $updateBody -Headers $headers
            Write-Host "Update successful!" -ForegroundColor Green
            Write-Host "Updated role has $($updateResponse.data.permissions.Count) permissions" -ForegroundColor Green
            
            # Verify the update
            Write-Host "7. Verifying update..." -ForegroundColor Yellow
            $verifyResponse = Invoke-RestMethod -Uri "http://localhost:5006/api/settings/roles/$($pmRole.id)" -Method GET -Headers $headers
            Write-Host "Verification - Role has $($verifyResponse.data.permissions.Count) permissions:" -ForegroundColor Green
            foreach ($perm in $verifyResponse.data.permissions) {
                Write-Host "   - $($perm.module):$($perm.action)" -ForegroundColor Cyan
            }
            
        } else {
            Write-Host "5. ERROR: Could not find required permissions!" -ForegroundColor Red
        }
        
    } else {
        Write-Host "3. ERROR: PropertyManager role not found!" -ForegroundColor Red
    }
    
} catch {
    Write-Host "ERROR: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "Response: $($_.Exception.Response)" -ForegroundColor Red
}

Write-Host "`nTest completed!" -ForegroundColor Green
