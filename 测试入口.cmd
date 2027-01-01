@echo off
setlocal
cd /d "%~dp0" || exit /b 1
set "PREVIEW_URL=http://127.0.0.1:3000/test.html"
node -e "fetch(process.env.PREVIEW_URL,{redirect:'error',signal:AbortSignal.timeout(1500)}).then(r=>{if(r.headers.get('x-portfolio-preview')!=='sora')process.exitCode=1}).catch(()=>{process.exitCode=1})"
if not errorlevel 1 (
  echo %PREVIEW_URL%
  if /i not "%BROWSER%"=="none" start "" "%PREVIEW_URL%"
  exit /b 0
)
call npm run dev -- --host 127.0.0.1 --open /test.html
if errorlevel 1 pause
