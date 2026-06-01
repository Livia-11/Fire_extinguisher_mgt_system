# Fire Safety System - Start All Services
# Run this from the project root: .\start-all.ps1
# First run installs dependencies automatically.

$root = Split-Path -Parent $MyInvocation.MyCommand.Path

function Install-If-Missing {
    param([string]$dir)
    if (-not (Test-Path "$dir\node_modules")) {
        Write-Host "Installing deps in $dir ..." -ForegroundColor DarkCyan
        & npm install --prefix $dir
    }
}

Write-Host "Checking dependencies..." -ForegroundColor Cyan
Install-If-Missing "$root\api-gateway"
Install-If-Missing "$root\services\auth-service"
Install-If-Missing "$root\services\client-service"
Install-If-Missing "$root\services\asset-service"
Install-If-Missing "$root\services\notification-service"
Install-If-Missing "$root\services\escalation-service"
Install-If-Missing "$root\frontend"

Write-Host ""
Write-Host "Starting all services..." -ForegroundColor Cyan

Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$root\services\auth-service'; npm start" -WindowStyle Normal
Start-Sleep -Seconds 1

Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$root\services\client-service'; npm start" -WindowStyle Normal
Start-Sleep -Seconds 1

Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$root\services\asset-service'; npm start" -WindowStyle Normal
Start-Sleep -Seconds 1

Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$root\services\notification-service'; npm start" -WindowStyle Normal
Start-Sleep -Seconds 1

Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$root\services\escalation-service'; npm start" -WindowStyle Normal
Start-Sleep -Seconds 1

Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$root\api-gateway'; npm start" -WindowStyle Normal
Start-Sleep -Seconds 2

Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$root\frontend'; npm run dev" -WindowStyle Normal

Write-Host ""
Write-Host "All services launched in separate windows." -ForegroundColor Green
Write-Host "  Frontend  -> http://localhost:5173" -ForegroundColor Yellow
Write-Host "  API GW    -> http://localhost:3000" -ForegroundColor Yellow
Write-Host "  Auth      -> http://localhost:3001" -ForegroundColor Yellow
Write-Host "  Clients   -> http://localhost:3002" -ForegroundColor Yellow
Write-Host "  Assets    -> http://localhost:3003" -ForegroundColor Yellow
Write-Host "  Notifs    -> http://localhost:3004" -ForegroundColor Yellow
Write-Host "  Escalate  -> http://localhost:3005" -ForegroundColor Yellow
