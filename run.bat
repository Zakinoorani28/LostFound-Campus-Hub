@echo off
title Lost ^& Found Campus Hub - Compiler
color 0A
echo.
echo  =========================================
echo   Lost ^& Found Campus Hub
echo   Compiling with g++ (C++17)
echo  =========================================
echo.

REM --- Look for g++ in common locations ---
set GPP=
where g++ >nul 2>&1 && set GPP=g++

if "%GPP%"=="" (
  if exist "C:\msys64\ucrt64\bin\g++.exe"   set GPP=C:\msys64\ucrt64\bin\g++.exe
  if exist "C:\msys64\mingw64\bin\g++.exe"  set GPP=C:\msys64\mingw64\bin\g++.exe
  if exist "C:\MinGW\bin\g++.exe"           set GPP=C:\MinGW\bin\g++.exe
  if exist "C:\mingw64\bin\g++.exe"         set GPP=C:\mingw64\bin\g++.exe
)

if "%GPP%"=="" (
  echo  [ERROR] g++ not found!
  echo.
  echo  Install one of these:
  echo    WinLibs  : https://winlibs.com/
  echo    MSYS2    : https://www.msys2.org/
  echo.
  echo  After installing, add the bin\ folder to your PATH.
  pause
  exit /b 1
)

echo  [*] Using: %GPP%
echo.

"%GPP%" -std=c++17 -Wall -o LostFoundHub.exe main.cpp

if %errorlevel% NEQ 0 (
  echo.
  echo  [FAIL] Compilation failed. Fix errors above.
  pause
  exit /b 1
)

echo.
echo  [OK] Compiled! Starting program...
echo  =========================================
echo.
LostFoundHub.exe
pause
