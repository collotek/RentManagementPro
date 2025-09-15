# Test script to check messages API
Write-Host "Testing Messages API..."

# Test 1: Check if server is responding
try {
    $response = Invoke-WebRequest -Uri "http://localhost:5002/api/Health" -Method GET -TimeoutSec 5
    Write-Host "✅ Server is responding: $($response.StatusCode)"
} catch {
    Write-Host "❌ Server not responding: $($_.Exception.Message)"
    exit 1
}

# Test 2: Check messages endpoint (will get 401 without auth, but that's expected)
try {
    $response = Invoke-WebRequest -Uri "http://localhost:5002/api/Messages" -Method GET -TimeoutSec 5
    Write-Host "✅ Messages endpoint accessible: $($response.StatusCode)"
} catch {
    if ($_.Exception.Response.StatusCode -eq 401) {
        Write-Host "✅ Messages endpoint requires auth (expected): 401 Unauthorized"
    } else {
        Write-Host "❌ Messages endpoint error: $($_.Exception.Message)"
    }
}

# Test 3: Check conversations endpoint
try {
    $response = Invoke-WebRequest -Uri "http://localhost:5002/api/Messages/conversations" -Method GET -TimeoutSec 5
    Write-Host "✅ Conversations endpoint accessible: $($response.StatusCode)"
} catch {
    if ($_.Exception.Response.StatusCode -eq 401) {
        Write-Host "✅ Conversations endpoint requires auth (expected): 401 Unauthorized"
    } else {
        Write-Host "❌ Conversations endpoint error: $($_.Exception.Message)"
    }
}

Write-Host "`n🎯 Next steps:"
Write-Host "1. Open your browser and go to the Messages page"
Write-Host "2. Enable the debug panel (click the warning icon)"
Write-Host "3. Check if the current user ID is loaded"
Write-Host "4. Try sending a message and watch the console logs"

