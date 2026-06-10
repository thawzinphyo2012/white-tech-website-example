@echo off
title White Technology - Local Server
echo.
echo Starting website at http://127.0.0.1:8000/
echo.
echo  Website:  http://127.0.0.1:8000/
echo  Admin:    http://127.0.0.1:8000/#login
echo  Login:    admin@whitetechnology.io / password
echo.
cd /d "%~dp0backend"
php artisan serve
