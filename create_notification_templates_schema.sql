-- Create Notification Templates Table
CREATE TABLE NotificationTemplates (
    Id INT PRIMARY KEY IDENTITY(1,1),
    Type NVARCHAR(50) NOT NULL, -- 'payment_reminder', 'maintenance_update', 'lease_expiry', 'system_alert'
    Name NVARCHAR(100) NOT NULL,
    Description NVARCHAR(500),
    Enabled BIT DEFAULT 1,
    TimingConfig NVARCHAR(MAX), -- JSON configuration for timing
    MessageConfig NVARCHAR(MAX), -- JSON configuration for messages
    TargetConfig NVARCHAR(MAX), -- JSON configuration for targeting
    CreatedBy INT NOT NULL,
    CreatedAt DATETIME2 DEFAULT GETDATE(),
    UpdatedAt DATETIME2 DEFAULT GETDATE()
);

-- Create Custom Notifications Table
CREATE TABLE CustomNotifications (
    Id INT PRIMARY KEY IDENTITY(1,1),
    Title NVARCHAR(200) NOT NULL,
    Message NVARCHAR(MAX) NOT NULL,
    Type NVARCHAR(50) NOT NULL,
    Priority NVARCHAR(20) NOT NULL,
    TargetType NVARCHAR(20) NOT NULL, -- 'all', 'specific', 'property', 'role'
    TargetConfig NVARCHAR(MAX), -- JSON targeting configuration
    ActionUrl NVARCHAR(500),
    ActionText NVARCHAR(100),
    ScheduledFor DATETIME2,
    IsSent BIT DEFAULT 0,
    CreatedBy INT NOT NULL,
    CreatedAt DATETIME2 DEFAULT GETDATE(),
    SentAt DATETIME2
);

-- Create Notification Template Overrides Table
CREATE TABLE NotificationTemplateOverrides (
    Id INT PRIMARY KEY IDENTITY(1,1),
    TemplateId INT NOT NULL,
    OverrideType NVARCHAR(50) NOT NULL, -- 'pause', 'modify', 'disable'
    OverrideConfig NVARCHAR(MAX), -- JSON configuration for override
    StartDate DATETIME2 NOT NULL,
    EndDate DATETIME2,
    CreatedBy INT NOT NULL,
    CreatedAt DATETIME2 DEFAULT GETDATE(),
    FOREIGN KEY (TemplateId) REFERENCES NotificationTemplates(Id)
);

-- Insert default notification templates
INSERT INTO NotificationTemplates (Type, Name, Description, Enabled, TimingConfig, MessageConfig, TargetConfig, CreatedBy) VALUES
('payment_reminder', 'Rent Payment Reminder', 'Automated rent payment reminders', 1, 
 '{"advanceDays": 5, "dueDateReminder": true, "overdueDays": [1, 3, 5, 7]}',
 '{"title": "Rent Payment Due Soon", "body": "Your rent payment of ${amount} is due in ${days} days", "actionText": "Pay Now"}',
 '{"allTenants": true, "propertyIds": [], "unitTypes": [], "leaseStatus": ["active"]}',
 1),

('maintenance_update', 'Maintenance Status Update', 'Maintenance request status updates', 1,
 '{"statusChange": true, "completionAlert": true, "emergencyAlert": true}',
 '{"title": "Maintenance Update", "body": "Your maintenance request #${requestId} status: ${status}", "actionText": "View Details"}',
 '{"allTenants": true, "propertyIds": [], "unitTypes": [], "leaseStatus": ["active"]}',
 1),

('lease_expiry', 'Lease Expiration Warning', 'Lease expiration and renewal reminders', 1,
 '{"expiryDays": [30, 14, 7, 1], "renewalReminder": true}',
 '{"title": "Lease Expiring Soon", "body": "Your lease for ${unit} expires in ${days} days", "actionText": "Renew Lease"}',
 '{"allTenants": true, "propertyIds": [], "unitTypes": [], "leaseStatus": ["active"]}',
 1),

('system_alert', 'System Alert', 'System-wide alerts and notifications', 1,
 '{"immediate": true, "scheduled": false}',
 '{"title": "System Alert", "body": "${message}", "actionText": "View Details"}',
 '{"allTenants": true, "propertyIds": [], "unitTypes": [], "leaseStatus": ["active"]}',
 1);

-- Add indexes for better performance
CREATE INDEX IX_NotificationTemplates_Type ON NotificationTemplates(Type);
CREATE INDEX IX_NotificationTemplates_Enabled ON NotificationTemplates(Enabled);
CREATE INDEX IX_CustomNotifications_TargetType ON CustomNotifications(TargetType);
CREATE INDEX IX_CustomNotifications_ScheduledFor ON CustomNotifications(ScheduledFor);
CREATE INDEX IX_CustomNotifications_IsSent ON CustomNotifications(IsSent);
CREATE INDEX IX_NotificationTemplateOverrides_TemplateId ON NotificationTemplateOverrides(TemplateId);
CREATE INDEX IX_NotificationTemplateOverrides_StartDate ON NotificationTemplateOverrides(StartDate);
