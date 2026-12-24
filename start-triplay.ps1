# Menjalankan Backend Laravel (127.0.0.1:8000) dan Frontend React (localhost:3000) sekaligus
$root = Split-Path -Parent $MyInvocation.MyCommand.Path

Write-Host "Menjalankan Triplay Backend (http://127.0.0.1:8000)..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$root\backend'; php artisan serve --host=127.0.0.1 --port=8000"

Write-Host "Menjalankan Triplay Frontend (http://localhost:3000)..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$root\frontend'; npm run dev"

Start-Sleep -Seconds 3
Start-Process "http://localhost:3000"
Write-Host "Selesai! Tutup kedua jendela terminal jika ingin menghentikan server." -ForegroundColor Yellow
