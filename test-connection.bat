@echo off
echo Testing RentManager Pro Backend Connection...
echo.

echo 1. Testing if backend is running on port 5002...
curl -s http://localhost:5002/api/health
echo.
echo.

echo 2. Testing if backend responds to a simple request...
curl -s http://localhost:5002/api/health
echo.
echo.

echo 3. Testing if we can reach the payments endpoint...
curl -s http://localhost:5002/api/Payments
echo.
echo.

echo 4. Testing with verbose output...
curl -v http://localhost:5002/api/health
echo.
echo.

echo Connection test complete.
pause
