@echo off
title MongoDB Local Daemon
echo ===================================================
echo   FRESCO LOCAL MONGODB DAEMON
echo ===================================================
echo [INFO] Starting MongoDB with local workspace dbpath...
echo [INFO] Data directory: %~dp0backend\data
echo [INFO] Binding to: 127.0.0.1:27017
echo [INFO] Press Ctrl+C to stop the database.
echo ---------------------------------------------------
"C:\Program Files\MongoDB\Server\8.2\bin\mongod.exe" --dbpath "%~dp0backend\data" --port 27017 --bind_ip 127.0.0.1
if %ERRORLEVEL% neq 0 (
    echo [ERROR] MongoDB failed to start.
    echo Please make sure no other MongoDB instance is running on port 27017.
    pause
)
