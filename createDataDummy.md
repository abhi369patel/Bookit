FOR CREATE FLIGHTS:
{
  "flightNumber": "AI-202",
  "source": "Ahmedabad",
  "destination": "Delhi",
  "flightDate": "2025-12-20",
  "departureTime": "08:30",
  "arrivalTime": "10:10",
  "basePrice": 4000,
  "totalSeats": 180
}

{
  "flightNumber": "AI-305",
  "source": "Mumbai",
  "destination": "Bangalore",
  "flightDate": "2025-12-22",
  "departureTime": "14:45",
  "arrivalTime": "16:10",
  "basePrice": 5200,
  "totalSeats": 150
}

{
  "flightNumber": "AI-550",
  "source": "Delhi",
  "destination": "Kolkata",
  "flightDate": "2025-12-25",
  "departureTime": "06:15",
  "arrivalTime": "08:55",
  "basePrice": 4500,
  "totalSeats": 200
}



db.users.insertOne({
  firstName: "Admin",
  lastName: "Account",
  email: "admin@system.com",
  password: "$2a$10$9fUfFnL1hvczCmDnFr7f8uH7hlj5bt1049o5KzhzbaXaUgS0RsyaK",
  role: "admin"
})


