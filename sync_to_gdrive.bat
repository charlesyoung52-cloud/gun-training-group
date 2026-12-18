@echo off
echo Mirroring D:\Gun Training Group to G:\My Drive\Antigravity Projects\Gun Training Group ...
robocopy "D:\Gun Training Group" "G:\My Drive\Antigravity Projects\Gun Training Group" /MIR /FFT /Z /W:2 /R:2 /XD node_modules __pycache__
if %ERRORLEVEL% LEQ 7 (
    echo Sync completed successfully.
    exit /b 0
) else (
    echo Sync encountered errors: %ERRORLEVEL%
    exit /b %ERRORLEVEL%
)
