# Simple script to start all services
Write-Host "Starting all services..." -ForegroundColor Green

# Backend Services
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd 'a:\Study\Nirma M.tech\Sem 1\SD\Term Project\TryBookit\TrySecondAG\services\auth-service'; npm run dev"
Start-Sleep -Milliseconds 500

Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd 'a:\Study\Nirma M.tech\Sem 1\SD\Term Project\TryBookit\TrySecondAG\services\flight-service'; npm run dev"
Start-Sleep -Milliseconds 500

Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd 'a:\Study\Nirma M.tech\Sem 1\SD\Term Project\TryBookit\TrySecondAG\services\pricing-service'; npm run dev"
Start-Sleep -Milliseconds 500

Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd 'a:\Study\Nirma M.tech\Sem 1\SD\Term Project\TryBookit\TrySecondAG\services\search-service'; npm run dev"
Start-Sleep -Milliseconds 500

Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd 'a:\Study\Nirma M.tech\Sem 1\SD\Term Project\TryBookit\TrySecondAG\services\booking-service'; npm run dev"
Start-Sleep -Milliseconds 500

Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd 'a:\Study\Nirma M.tech\Sem 1\SD\Term Project\TryBookit\TrySecondAG\services\notification-service'; npm run dev"
Start-Sleep -Milliseconds 500

Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd 'a:\Study\Nirma M.tech\Sem 1\SD\Term Project\TryBookit\TrySecondAG\services\admin-service'; npm run dev"
Start-Sleep -Milliseconds 500

# Frontend Apps
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd 'a:\Study\Nirma M.tech\Sem 1\SD\Term Project\TryBookit\TrySecondAG\frontend\admin-side'; npm start"
Start-Sleep -Seconds 2

Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd 'a:\Study\Nirma M.tech\Sem 1\SD\Term Project\TryBookit\TrySecondAG\frontend\customer-side'; npm start"


Write-Host "All services started!" -ForegroundColor Green
Write-Host "9 terminal windows opened" -ForegroundColor Cyan
