-- Clear existing notifications
DELETE FROM Notifications;

-- Insert sample notification data
INSERT INTO Notifications (UserId, TenantId, PropertyId, UnitId, Type, Priority, Title, Message, ActionUrl, ActionText, IsRead, CreatedAt)
VALUES 
-- Payment notifications
(1, 1, 1, 1, 'Payment', 'high', 'Rent Payment Due Soon', 'Rent payment of $1,200.00 is due in 5 days on Jan 15, 2025', '/app/payments/1', 'View Payment', 0, DATEADD(hour, -2, GETUTCDATE())),
(1, 2, 1, 2, 'Payment', 'urgent', 'Rent Payment Overdue - 3 Days', 'Rent payment of $1,200.00 is 3 days overdue. Late fee: $50.00', '/app/payments/2', 'Pay Now', 0, DATEADD(hour, -1, GETUTCDATE())),
(1, 1, 1, 1, 'Payment', 'normal', 'Payment Received', '✅ Rent payment of $1,200.00 received successfully. Thank you!', '/app/payments/3', 'View Receipt', 1, DATEADD(day, -1, GETUTCDATE())),

-- Maintenance notifications
(1, 3, 2, 3, 'Maintenance', 'high', 'Maintenance Request Completed', 'Maintenance request #123 has been completed in Unit 3A', '/app/maintenance/123', 'View Details', 0, DATEADD(minute, -30, GETUTCDATE())),
(1, 4, 2, 4, 'Maintenance', 'normal', 'New Maintenance Request', 'New maintenance request submitted for Unit 4A - Plumbing issue', '/app/maintenance/124', 'View Request', 0, DATEADD(hour, -3, GETUTCDATE())),

-- Lease notifications
(1, 4, 2, 4, 'Lease', 'normal', 'Lease Expiring Soon', 'Lease for Unit 4A expires in 30 days. Renewal options available.', '/app/leases/4', 'View Lease', 0, DATEADD(hour, -4, GETUTCDATE())),
(1, 5, 3, 5, 'Lease', 'high', 'Lease Renewal Reminder', 'Lease renewal deadline approaching - 7 days left for Unit 5A', '/app/leases/5', 'Renew Lease', 0, DATEADD(hour, -6, GETUTCDATE())),

-- System notifications
(1, NULL, NULL, NULL, 'System', 'normal', 'System Backup Completed', 'Daily backup completed successfully at 2:00 AM', NULL, NULL, 1, DATEADD(hour, -12, GETUTCDATE())),
(1, NULL, NULL, NULL, 'System', 'low', 'New Property Added', 'New property "Sunset Apartments" added to your portfolio', '/app/properties/1', 'View Property', 0, DATEADD(day, -2, GETUTCDATE()));

-- Show the results
SELECT 
    Id,
    Title,
    Message,
    Type,
    Priority,
    IsRead,
    CreatedAt,
    ActionUrl,
    ActionText
FROM Notifications 
ORDER BY CreatedAt DESC;
