@echo off
rem I-double-click para i-download ang lahat ng video ng mga aralin (para gumana kahit walang internet).
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0download-videos.ps1"
pause
