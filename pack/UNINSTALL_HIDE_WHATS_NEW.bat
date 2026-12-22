@echo off
setlocal EnableExtensions
title Hide What's New - Uninstall

set "PLUGIN_NAME=com.saruteki.hide-whats-new.star"

if defined STEAM_DIR goto :steam_found
set "PF86=%ProgramFiles(x86)%"
set "PF=%ProgramFiles%"
if exist "%PF86%\Steam\millennium\plugins" set "STEAM_DIR=%PF86%\Steam"
if defined STEAM_DIR goto :steam_found
if exist "%PF%\Steam\millennium\plugins" set "STEAM_DIR=%PF%\Steam"
if defined STEAM_DIR goto :steam_found
for /f "tokens=2,*" %%A in ('reg query "HKCU\Software\Valve\Steam" /v SteamPath 2^>nul ^| findstr /I "SteamPath"') do set "STEAM_DIR=%%B"
if defined STEAM_DIR goto :steam_reg_done
for /f "tokens=2,*" %%A in ('reg query "HKLM\SOFTWARE\WOW6432Node\Valve\Steam" /v InstallPath 2^>nul ^| findstr /I "InstallPath"') do set "STEAM_DIR=%%B"
:steam_reg_done
if defined STEAM_DIR set "STEAM_DIR=%STEAM_DIR:/=\%"

:steam_found
if defined STEAM_DIR goto :steam_ok
echo ERROR: Steam was not found.
echo Set STEAM_DIR to your Steam folder and run this script again.
pause
exit /b 1
:steam_ok
if exist "%STEAM_DIR%\millennium\plugins" goto :millennium_ok
echo ERROR: Millennium was not found in:
echo   "%STEAM_DIR%\millennium"
pause
exit /b 1
:millennium_ok

:wait_steam_closed
set "STEAM_RUNNING=0"
tasklist /FI "IMAGENAME eq steam.exe" 2>NUL | "%SystemRoot%\System32\find.exe" /I "steam.exe" >NUL
if not errorlevel 1 set "STEAM_RUNNING=1"
tasklist /FI "IMAGENAME eq steamwebhelper.exe" 2>NUL | "%SystemRoot%\System32\find.exe" /I "steamwebhelper.exe" >NUL
if not errorlevel 1 set "STEAM_RUNNING=1"
if "%STEAM_RUNNING%"=="0" goto :steam_closed
echo Steam is running. Please close Steam completely.
echo Press any key when Steam is closed, or press Ctrl+C to cancel.
pause >NUL
goto :wait_steam_closed

:steam_closed
set "PLUGIN_DST=%STEAM_DIR%\millennium\plugins\%PLUGIN_NAME%"
if not exist "%PLUGIN_DST%" goto :plugin_missing
del /F /Q "%PLUGIN_DST%" >NUL 2>&1
if exist "%PLUGIN_DST%" goto :need_elevation
echo Plugin removed.
goto :done

:plugin_missing
echo Plugin was not found in:
echo   "%STEAM_DIR%\millennium\plugins"
echo Nothing to remove.
goto :done

:need_elevation
if "%~1"=="--elevated" goto :admin_error
echo Administrator rights are needed. Requesting permission...
powershell -NoProfile -ExecutionPolicy Bypass -Command "Start-Process -FilePath '%~f0' -ArgumentList '--elevated' -Verb RunAs"
if errorlevel 1 goto :elevation_refused
exit /b 0

:admin_error
echo ERROR: Could not remove the plugin. Run this script as administrator.
pause
exit /b 1

:elevation_refused
echo ERROR: Administrator permission was refused.
pause
exit /b 1

:done
echo.
echo Done. Start Steam.
pause
exit /b 0
