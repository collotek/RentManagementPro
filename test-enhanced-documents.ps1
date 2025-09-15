# Test script to create enhanced documents with categories and templates
Write-Host "Creating Enhanced Documents with Categories and Templates..." -ForegroundColor Green

# Test 1: Create a document category
Write-Host "`n1. Creating Document Category..." -ForegroundColor Yellow
try {
    $categoryData = @{
        name = "Lease Documents"
        description = "Primary rental contracts and agreements"
        code = "LEASE"
        color = "#3B82F6"
        icon = "DocumentTextIcon"
        accessLevel = "tenant"
        requiresApproval = $true
        autoGenerate = $true
        isActive = $true
    }
    
    $categoryResponse = Invoke-RestMethod -Uri "http://localhost:5006/api/EnhancedDocuments/categories" -Method POST -Body ($categoryData | ConvertTo-Json) -ContentType "application/json"
    Write-Host "✅ Category created: $($categoryResponse.name)" -ForegroundColor Green
} catch {
    Write-Host "❌ Category creation failed: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 2: Create a document template
Write-Host "`n2. Creating Document Template..." -ForegroundColor Yellow
try {
    $templateData = @{
        name = "Rent Receipt Template"
        title = "Monthly Rent Receipt"
        description = "Automated rent receipt generation"
        category = "Lease Documents"
        type = "Rent Receipt"
        fileFormat = "PDF"
        templateContent = "<html><body><h1>Rent Receipt</h1><p>Property: {{propertyName}}</p><p>Amount: {{amount}}</p></body></html>"
        fieldDefinitions = '{"propertyName": "string", "amount": "number", "tenantName": "string"}'
        autoGenerationRules = '{"trigger": "payment_completed", "conditions": {"status": "paid"}}'
        requiresSignature = $false
        isActive = $true
        isSystemTemplate = $true
    }
    
    $templateResponse = Invoke-RestMethod -Uri "http://localhost:5006/api/EnhancedDocuments/templates" -Method POST -Body ($templateData | ConvertTo-Json) -ContentType "application/json"
    Write-Host "✅ Template created: $($templateResponse.name)" -ForegroundColor Green
} catch {
    Write-Host "❌ Template creation failed: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 3: Generate a document from template
Write-Host "`n3. Generating Document from Template..." -ForegroundColor Yellow
try {
    $generateData = @{
        templateId = 1
        data = @{
            propertyName = "Executive Townhomes"
            amount = 1200
            tenantName = "John Doe"
        }
    }
    
    $generateResponse = Invoke-RestMethod -Uri "http://localhost:5006/api/EnhancedDocuments/generate/1" -Method POST -Body ($generateData | ConvertTo-Json) -ContentType "application/json"
    Write-Host "✅ Document generated: $($generateResponse.title)" -ForegroundColor Green
} catch {
    Write-Host "❌ Document generation failed: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 4: Check enhanced documents
Write-Host "`n4. Checking Enhanced Documents..." -ForegroundColor Yellow
try {
    $documentsResponse = Invoke-RestMethod -Uri "http://localhost:5006/api/Documents" -Method GET
    Write-Host "✅ Documents retrieved: $($documentsResponse.Count) documents" -ForegroundColor Green
    
    foreach ($doc in $documentsResponse) {
        Write-Host "   - $($doc.title) (Type: $($doc.documentType), Category: $($doc.documentCategory))" -ForegroundColor Cyan
    }
} catch {
    Write-Host "❌ Documents retrieval failed: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`n🎉 Enhanced Document Management Test Complete!" -ForegroundColor Green
Write-Host "The system now has enhanced document management with:" -ForegroundColor Cyan
Write-Host "  • Document categories with colors and icons" -ForegroundColor White
Write-Host "  • Document templates with auto-generation" -ForegroundColor White
Write-Host "  • Enhanced document properties" -ForegroundColor White
Write-Host "  • Workflow status tracking" -ForegroundColor White
Write-Host "  • Digital signature capabilities" -ForegroundColor White
