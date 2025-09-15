-- Check users in the database
SELECT 
    Id,
    Email,
    FirstName,
    LastName,
    Role,
    IsActive,
    CreatedAt
FROM Users
ORDER BY CreatedAt DESC;



