# Bookit Flight Booking System - Startup Scripts

This directory contains PowerShell scripts to easily start and stop all services for the Bookit Flight Booking System.

## Available Scripts

### 1. `start-all-services.ps1`
**Starts all backend microservices and frontend applications**

This script will open separate terminal windows for:
- 7 Backend Microservices (Auth, Flight, Pricing, Search, Booking, Notification, Admin)
- 2 Frontend Applications (Admin Dashboard, Customer App)

**Usage:**
```powershell
.\start-all-services.ps1
```

**What it does:**
- Opens 9 separate PowerShell windows
- Each service runs in its own terminal
- Shows startup progress in the main window
- Displays all service URLs when complete

### 2. `start-frontend-only.ps1`
**Starts only the frontend applications**

Use this when backend services are already running.

**Usage:**
```powershell
.\start-frontend-only.ps1
```

**What it does:**
- Opens 2 PowerShell windows for frontends
- Admin Dashboard on port 3010
- Customer App on port 3011

### 3. `stop-all-services.ps1`
**Stops all running Node.js processes**

Use this to cleanly shut down all services.

**Usage:**
```powershell
.\stop-all-services.ps1
```

**What it does:**
- Finds all Node.js processes
- Asks for confirmation
- Stops all Node.js services

## Prerequisites

Before running these scripts, ensure:

1. **Infrastructure is running:**
   ```bash
   docker-compose up -d
   ```
   This starts:
   - MongoDB (port 27020)
   - Kafka + Zookeeper (ports 9092, 29092)
   - Redis (port 6379)
   - NGINX (port 8080)

2. **Dependencies are installed:**
   - All backend services have `node_modules`
   - Both frontend apps have `node_modules`

## Quick Start Guide

### First Time Setup

1. **Start Infrastructure:**
   ```powershell
   docker-compose up -d
   ```

2. **Install Dependencies** (if not already done):
   ```powershell
   # Backend services
   cd services/auth-service
   npm install
   # Repeat for all services...

   # Frontend apps
   cd frontend/admin-side
   npm install
   
   cd ../customer-side
   npm install
   ```

3. **Start All Services:**
   ```powershell
   .\start-all-services.ps1
   ```

4. **Wait for Services to Start:**
   - Backend services: ~10-15 seconds
   - Frontend apps: ~30-60 seconds (first time)

5. **Access Applications:**
   - Admin Dashboard: http://localhost:3010
   - Customer App: http://localhost:3011
   - API Gateway: http://localhost:8080

### Daily Development

1. **Start Infrastructure:**
   ```powershell
   docker-compose up -d
   ```

2. **Start All Services:**
   ```powershell
   .\start-all-services.ps1
   ```

3. **When Done:**
   ```powershell
   .\stop-all-services.ps1
   docker-compose down
   ```

## Service Ports Reference

### Backend Services
| Service | Port | URL |
|---------|------|-----|
| Auth Service | 3000 | http://localhost:3000 |
| Flight Service | 3001 | http://localhost:3001 |
| Pricing Service | 3002 | http://localhost:3002 |
| Search Service | 3003 | http://localhost:3003 |
| Booking Service | 3004 | http://localhost:3004 |
| Notification Service | 3006 | http://localhost:3006 |
| Admin Service | 3007 | http://localhost:3007 |

### Frontend Applications
| Application | Port | URL |
|-------------|------|-----|
| Admin Dashboard | 3010 | http://localhost:3010 |
| Customer App | 3011 | http://localhost:3011 |

### Infrastructure
| Service | Port | URL |
|---------|------|-----|
| NGINX Gateway | 8080 | http://localhost:8080 |
| MongoDB | 27020 | mongodb://localhost:27020 |
| Kafka | 29092 | localhost:29092 |
| Redis | 6379 | localhost:6379 |

## Troubleshooting

### Script Execution Policy Error

If you get an error about script execution policy:

```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

### Port Already in Use

If a port is already in use:

1. Find the process:
   ```powershell
   netstat -ano | findstr :<PORT>
   ```

2. Kill the process:
   ```powershell
   taskkill /PID <PID> /F
   ```

Or use the stop script:
```powershell
.\stop-all-services.ps1
```

### Services Not Starting

1. Check if infrastructure is running:
   ```powershell
   docker ps
   ```

2. Check if dependencies are installed:
   ```powershell
   # Each service should have node_modules folder
   ls services/*/node_modules
   ls frontend/*/node_modules
   ```

3. Check logs in individual terminal windows

### Frontend Not Loading

1. Wait 30-60 seconds for first-time compilation
2. Check browser console for errors
3. Verify backend services are running
4. Check NGINX is running: http://localhost:8080/health

## Manual Start (Alternative)

If you prefer to start services manually:

### Backend Services
```powershell
# Terminal 1
cd services/auth-service
npm start

# Terminal 2
cd services/flight-service
npm start

# ... repeat for all services
```

### Frontend Apps
```powershell
# Terminal 8
cd frontend/admin-side
npm start

# Terminal 9
cd frontend/customer-side
npm start
```

## Tips

1. **Keep Infrastructure Running**: Leave Docker containers running during development
2. **Use Stop Script**: Always use `stop-all-services.ps1` for clean shutdown
3. **Check Logs**: Each service has its own terminal window for easy debugging
4. **Browser Auto-Open**: Frontends will auto-open in your default browser
5. **Hot Reload**: Both frontends support hot reload during development

## Creating Test Data

After starting all services, create an admin user:

```powershell
# Using PowerShell
Invoke-RestMethod -Uri "http://localhost:8080/api/auth/register" `
  -Method POST `
  -ContentType "application/json" `
  -Body '{"firstName":"Admin","lastName":"User","email":"admin@bookit.com","password":"admin123","role":"admin"}'
```

Or use Postman/Thunder Client:
```
POST http://localhost:8080/api/auth/register
{
  "firstName": "Admin",
  "lastName": "User",
  "email": "admin@bookit.com",
  "password": "admin123",
  "role": "admin"
}
```

## Support

For issues or questions:
1. Check individual service logs in terminal windows
2. Verify infrastructure is running: `docker ps`
3. Check MongoDB connection: `docker logs <mongo-container>`
4. Review service-specific README files

---

**Happy Coding!** 🚀
