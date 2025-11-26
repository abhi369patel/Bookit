# Bookit Flight Booking System - Frontend

This directory contains two separate React applications for the Bookit Flight Booking System:

1. **Admin-Side** - Flight management dashboard (Port 3010)
2. **Customer-Side** - Flight booking interface (Port 3011)

## Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- Backend services running (see main README)

## Project Structure

```
frontend/
├── admin-side/          # Admin dashboard application
│   ├── src/
│   │   ├── components/  # Reusable components
│   │   ├── context/     # Auth context
│   │   ├── pages/       # Page components
│   │   ├── services/    # API services
│   │   ├── App.js       # Main app component
│   │   └── App.css      # Global styles
│   └── package.json
│
└── customer-side/       # Customer booking application
    ├── src/
    │   ├── components/  # Reusable components
    │   ├── context/     # Auth context
    │   ├── pages/       # Page components
    │   ├── services/    # API services
    │   ├── App.js       # Main app component
    │   └── App.css      # Global styles
    └── package.json
```

## Installation

Both applications have already been created with `create-react-app` and dependencies installed.

If you need to reinstall dependencies:

### Admin-Side
```bash
cd frontend/admin-side
npm install
```

### Customer-Side
```bash
cd frontend/customer-side
npm install
```

## Running the Applications

### Start Admin Dashboard (Port 3010)
```bash
cd frontend/admin-side
npm start
```

The admin dashboard will open at: **http://localhost:3010**

### Start Customer Application (Port 3011)
```bash
cd frontend/customer-side
npm start
```

The customer app will open at: **http://localhost:3011**

## Running Both Applications Simultaneously

You can run both applications at the same time in separate terminal windows:

**Terminal 1 (Admin):**
```bash
cd frontend/admin-side
npm start
```

**Terminal 2 (Customer):**
```bash
cd frontend/customer-side
npm start
```

## Admin-Side Features

### Pages
- **Login** (`/login`) - Admin authentication
- **Dashboard** (`/dashboard`) - View all flights with edit/delete actions
- **Create Flight** (`/create-flight`) - Add new flights to the system
- **Edit Flight** (`/edit-flight/:id`) - Update existing flight information

### Default Admin Credentials
You need to create an admin user in the database first. Use the auth service to register a user with role "admin".

Example:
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

Then login at admin panel with:
- Email: `admin@bookit.com`
- Password: `admin123`

## Customer-Side Features

### Pages
- **Home** (`/`) - Landing page with flight search
- **Register** (`/register`) - Customer registration
- **Login** (`/login`) - Customer authentication
- **Search Results** (`/search-results`) - Display available flights
- **Booking** (`/booking`) - Book selected flight
- **Payment** (`/payment`) - Simulate payment
- **Booking Confirmation** (`/booking-confirmation`) - Confirmation page
- **My Bookings** (`/my-bookings`) - View booking history
- **Profile** (`/profile`) - User profile information

### User Flow
1. Register a new account or login
2. Search for flights by source, destination, and date
3. Select a flight from search results
4. Choose number of seats
5. Proceed to payment (test mode)
6. Receive booking confirmation

## API Integration

Both applications connect to the backend via NGINX gateway at:
```
http://localhost:8080
```

### Admin API Endpoints
- `POST /api/admin/login` - Admin login
- `POST /api/admin/flights/create` - Create flight
- `PUT /api/admin/flights/:id` - Update flight
- `DELETE /api/admin/flights/:id` - Delete flight
- `GET /api/admin/flights` - List all flights

### Customer API Endpoints
- `POST /api/auth/register` - Customer registration
- `POST /api/auth/login` - Customer login
- `GET /api/search/search` - Search flights
- `GET /api/pricing/get/:flightId` - Get flight pricing
- `POST /api/bookings/create` - Create booking
- `POST /api/bookings/confirm-test` - Confirm booking (test mode)

## Technologies Used

- **React** - UI library
- **React Router DOM** - Routing
- **Axios** - HTTP client
- **Context API** - State management
- **CSS3** - Styling

## Design Features

- Modern, premium UI design
- Responsive layout (mobile-friendly)
- Gradient backgrounds
- Smooth transitions and animations
- Card-based layouts
- Form validation
- Loading states
- Error handling

## Color Scheme

### Admin-Side
- Primary: Blue (#1E40AF, #3B82F6)
- Success: Green (#10B981)
- Danger: Red (#EF4444)

### Customer-Side
- Primary: Blue (#1E40AF, #0EA5E9)
- Accent: Orange (#F97316)
- Success: Green (#10B981)

## Development Notes

### Authentication
- JWT tokens stored in localStorage
- Tokens included in Authorization header
- Protected routes redirect to login if not authenticated
- Separate auth contexts for admin and customer

### State Management
- React Context API for global state
- Local state for component-specific data
- No external state management library needed

### Code Structure
- Components are functional with hooks
- Consistent naming conventions
- Modular CSS files
- Reusable components

## Troubleshooting

### Port Already in Use
If ports 3010 or 3011 are already in use, you can change them in `package.json`:

**Admin:**
```json
"scripts": {
  "start": "set PORT=3010 && react-scripts start"
}
```

**Customer:**
```json
"scripts": {
  "start": "set PORT=3011 && react-scripts start"
}
```

### Backend Connection Issues
Ensure all backend services are running:
- MongoDB
- Kafka
- Redis
- All microservices
- NGINX gateway on port 8080

### CORS Errors
If you encounter CORS errors, ensure NGINX is properly configured to allow requests from the frontend origins.

## Building for Production

### Admin-Side
```bash
cd frontend/admin-side
npm run build
```

### Customer-Side
```bash
cd frontend/customer-side
npm run build
```

Build files will be in the `build/` directory of each application.

## Future Enhancements

- Real-time booking updates
- Advanced search filters
- Booking history with pagination
- Profile editing
- Password reset functionality
- Email notifications
- Payment gateway integration
- Seat map visualization
- Multi-language support

## Support

For issues or questions, please refer to the main project documentation or contact the development team.

---

**Bookit** - Your Flight Partner ✈️
