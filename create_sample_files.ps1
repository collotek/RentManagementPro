# Create sample files for document download testing
$uploadsDir = "RentalManagement.API\uploads\documents"

# Create directory if it doesn't exist
if (!(Test-Path $uploadsDir)) {
    New-Item -ItemType Directory -Path $uploadsDir -Force
}

# Create sample PDF content (simplified)
$sampleFiles = @(
    @{
        Name = "sample-lease-agreement.pdf"
        Content = "Sample Lease Agreement - This is a demonstration PDF file for testing document download functionality."
    },
    @{
        Name = "rent-receipt-january.pdf"
        Content = "Rent Receipt - January 2024 - Amount: $1,200 - Status: Paid"
    },
    @{
        Name = "maintenance-request-001.pdf"
        Content = "Maintenance Request #001 - Issue: Leaky faucet - Status: Completed"
    },
    @{
        Name = "insurance-policy-2024.pdf"
        Content = "Property Insurance Policy 2024 - Coverage: $500,000 - Valid until Dec 31, 2024"
    },
    @{
        Name = "inspection-report.pdf"
        Content = "Property Inspection Report - Date: January 15, 2024 - Status: Passed"
    }
)

foreach ($file in $sampleFiles) {
    $filePath = Join-Path $uploadsDir $file.Name
    $file.Content | Out-File -FilePath $filePath -Encoding UTF8
    Write-Host "Created: $filePath"
}

Write-Host "Sample files created successfully!"
