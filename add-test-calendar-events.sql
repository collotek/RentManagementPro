-- Add test calendar events to the database
USE [RentalManagementDB]
GO

-- Insert sample calendar events
INSERT INTO [dbo].[CalendarEvents] 
([Title], [Type], [Date], [Time], [Duration], [Location], [AssignedTo], [Status], [Priority], [Description], [Color], [Icon], [CreatedAt])
VALUES 
('Property Inspection - Main Building', 'Inspection', '2024-12-15 10:00:00', '10:00', '2 hours', 'Main Building', 'Property Manager', 'scheduled', 'medium', 'Quarterly property inspection for main building', '#8B5CF6', 'BuildingOfficeIcon', GETUTCDATE()),

('Tenant Meeting - John Smith', 'Meeting', '2024-12-16 14:00:00', '14:00', '1 hour', 'Office', 'Property Manager', 'scheduled', 'medium', 'Meeting with tenant John Smith regarding lease renewal', '#6366F1', 'UserIcon', GETUTCDATE()),

('Maintenance - HVAC Repair', 'Maintenance', '2024-12-17 09:00:00', '09:00', '4 hours', 'Unit 101', 'Maintenance Team', 'scheduled', 'high', 'HVAC system repair in Unit 101', '#3B82F6', 'WrenchScrewdriverIcon', GETUTCDATE()),

('Lease Renewal - Unit 205', 'Lease', '2024-12-18 11:00:00', '11:00', '1 hour', 'Office', 'Property Manager', 'scheduled', 'medium', 'Lease renewal meeting for Unit 205', '#F59E0B', 'DocumentDuplicateIcon', GETUTCDATE()),

('Payment Collection', 'Payment', '2024-12-19 10:00:00', '10:00', '2 hours', 'Office', 'Property Manager', 'scheduled', 'medium', 'Monthly rent collection from tenants', '#10B981', 'CurrencyDollarIcon', GETUTCDATE()),

('Administrative Review', 'Administrative', '2024-12-20 15:00:00', '15:00', '1 hour', 'Office', 'Property Manager', 'scheduled', 'low', 'Monthly administrative review and planning', '#6B7280', 'DocumentDuplicateIcon', GETUTCDATE())
GO

-- Verify the data was inserted
SELECT COUNT(*) as 'Total Calendar Events' FROM [dbo].[CalendarEvents]
GO

SELECT [Id], [Title], [Type], [Date], [Time], [Status], [Priority] 
FROM [dbo].[CalendarEvents] 
ORDER BY [Date]
GO

