@echo off
rem I-double-click BAGO i-upload sa Netlify kapag may binago sa app (para gumana ang offline na bersiyon).
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0update-offline.ps1"
pause
