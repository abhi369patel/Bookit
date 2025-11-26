# Bookit Flight Booking System

A comprehensive Flight Booking and Reservation System built with microservices architecture for a single private airline company.

## 🚀 Quick Start

### Using Startup Scripts (Recommended)

1. **Start Infrastructure:**
   ```bash
   docker-compose up -d
   ```

2. **Start All Services:**
   ```powershell
   .\start-all-services.ps1
   ```

3. **Access Applications:**
   - Admin Dashboard: http://localhost:3010
   - Customer App: http://localhost:3011
   - API Gateway: http://localhost:8080

4. **Stop All Services:**
   ```powershell
   .\stop-all-services.ps1
   ```

📖 **See [STARTUP-SCRIPTS.md](./STARTUP-SCRIPTS.md) for detailed instructions**

---

## 📁 Project Structure

```
TrySecondAG/
├── services/                    # Backend microservices
│   ├── auth-service/           # Authentication (Port 3000)
│   ├── flight-service/         # Flight management (Port 3001)
│   ├── pricing-service/        # Dynamic pricing (Port 3002)
│   ├── search-service/         # Flight search (Port 3003)
│   ├── booking-service/        # Booking management (Port 3004)
│   ├── notification-service/   # Notifications (Port 3006)
│   └── admin-service/          # Admin operations (Port 3007)
├── frontend/                    # Frontend applications
│   ├── admin-side/             # Admin dashboard (Port 3010)
│   └── customer-side/          # Customer app (Port 3011)
├── nginx/                       # NGINX reverse proxy
├── scripts/                     # Utility scripts
├── docker-compose.yml          # Infrastructure setup
├── start-all-services.ps1      # Start all services
├── start-frontend-only.ps1     # Start frontends only
└── stop-all-services.ps1       # Stop all services
```

---

## 🏗️ Architecture

### Microservices
- **Auth Service**: User authentication and JWT token management
- **Flight Service**: CRUD operations for flights
- **Pricing Service**: Dynamic pricing with Kafka integration
- **Search Service**: Cached flight search with Redis
- **Booking Service**: Booking creation and confirmation
- **Notification Service**: Email notifications via Kafka
- **Admin Service**: Admin-specific operations

### Frontend Applications
- **Admin Dashboard**: Flight management interface
- **Customer App**: Flight search and booking interface

### Infrastructure
- **MongoDB**: Database (Port 27020)
- **Kafka + Zookeeper**: Event streaming
- **Redis**: Caching layer (Port 6379)
- **NGINX**: API Gateway (Port 8080)

---

## 🔧 Manual Setup

### Prerequisites
- Node.js (v14+)
- Docker & Docker Compose
- MongoDB Compass (optional)

### Infrastructure Setup

```bash
# Start infrastructure
docker-compose up -d

# Verify services
docker ps
```

### Backend Services

```bash
# Install dependencies for each service
cd services/auth-service && npm install
cd services/flight-service && npm install
# ... repeat for all services

# Start each service (in separate terminals)
cd services/auth-service && npm start
cd services/flight-service && npm start
# ... repeat for all services
```

### Frontend Applications

```bash
# Install dependencies
cd frontend/admin-side && npm install
cd frontend/customer-side && npm install

# Start applications
cd frontend/admin-side && npm start    # Port 3010
cd frontend/customer-side && npm start # Port 3011
```

---

## 📊 Service Ports

| Service | Port | URL |
|---------|------|-----|
| Auth Service | 3000 | http://localhost:3000 |
| Flight Service | 3001 | http://localhost:3001 |
| Pricing Service | 3002 | http://localhost:3002 |
| Search Service | 3003 | http://localhost:3003 |
| Booking Service | 3004 | http://localhost:3004 |
| Notification Service | 3006 | http://localhost:3006 |
| Admin Service | 3007 | http://localhost:3007 |
| **Admin Dashboard** | **3010** | **http://localhost:3010** |
| **Customer App** | **3011** | **http://localhost:3011** |
| **NGINX Gateway** | **8080** | **http://localhost:8080** |

---

## 🗄️ Database Connections

### MongoDB
- **Container**: `mongodb://mongo:27020/?replicaSet=rs0`
- **Local (Compass)**: `mongodb://localhost:27020/?replicaSet=rs0`

### Kafka
- **Container**: `kafka:9092`
- **Local**: `localhost:29092`

### Redis
- **Container**: `redis:6379`
- **Local**: `localhost:6379`

---

## 🎯 API Gateway Routes

All services are accessible through NGINX at `http://localhost:8080`:

```
http://localhost:8080/api/auth/
http://localhost:8080/api/flights/
http://localhost:8080/api/pricing/
http://localhost:8080/api/search/
http://localhost:8080/api/bookings/
http://localhost:8080/api/notifications/
http://localhost:8080/api/admin/
```

---

## 👤 Creating Test Users

### Admin User
```bash
POST http://localhost:8080/api/auth/register
{
  "firstName": "Admin",
  "lastName": "User",
  "email": "admin@bookit.com",
  "password": "admin123",
  "role": "admin"
}
```

### Customer User
```bash
POST http://localhost:8080/api/auth/register
{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

---

## 📚 Documentation

- **Frontend Guide**: [frontend/README.md](./frontend/README.md)
- **Startup Scripts**: [STARTUP-SCRIPTS.md](./STARTUP-SCRIPTS.md)
- **Implementation Details**: See walkthrough.md in artifacts

---

## 🛠️ Development

### Running Individual Services

```bash
# Backend service
cd services/<service-name>
npm start

# Frontend app
cd frontend/<app-name>
npm start
```

### Building for Production

```bash
# Backend services
cd services/<service-name>
npm run build

# Frontend apps
cd frontend/<app-name>
npm run build
```

---

## 🐛 Troubleshooting

### Port Conflicts
```powershell
# Find process using port
netstat -ano | findstr :<PORT>

# Kill process
taskkill /PID <PID> /F
```

### Services Not Starting
1. Check Docker containers: `docker ps`
2. Check service logs in terminal windows
3. Verify dependencies: `npm install`

### Frontend Issues
1. Clear browser cache
2. Check backend services are running
3. Verify NGINX gateway: http://localhost:8080/health

---

## 🎨 Features

### Admin Dashboard
- ✅ Flight CRUD operations
- ✅ Real-time flight list
- ✅ Modern, responsive UI
- ✅ Secure authentication

### Customer App
- ✅ Flight search with filters
- ✅ Dynamic pricing display
- ✅ Complete booking flow
- ✅ Payment simulation
- ✅ Booking confirmation
- ✅ User profile management

---

## 🔒 Security

- JWT-based authentication
- Password hashing with bcrypt
- Protected API routes
- CORS configuration
- Input validation

---

## 📈 Future Enhancements

- Real-time seat availability
- Advanced search filters
- Email notifications
- Payment gateway integration
- Booking history with pagination
- Multi-language support

---

## 📝 License

This project is part of an academic assignment.

---

## 👥 Support

For issues or questions, refer to the documentation or check individual service logs.

---

**Bookit** - Your Flight Partner ✈️