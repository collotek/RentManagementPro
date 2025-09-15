-- RentManager Pro Database Setup Script
-- Run this script in MySQL to create the database and user

-- Create the database
CREATE DATABASE IF NOT EXISTS RentalManagement;

-- Use the database
USE RentalManagement;

-- Create a dedicated user (optional - you can use root if preferred)
-- CREATE USER IF NOT EXISTS 'rentaluser'@'localhost' IDENTIFIED BY 'your_secure_password';
-- GRANT ALL PRIVILEGES ON RentalManagement.* TO 'rentaluser'@'localhost';
-- FLUSH PRIVILEGES;

-- Show the created database
SHOW DATABASES;

-- Verify we're using the correct database
SELECT DATABASE();

-- Note: The Entity Framework Code-First approach will create all tables automatically
-- when you run the application for the first time.

-- To verify the connection, you can test with:
-- mysql -u root -p -h localhost RentalManagement










