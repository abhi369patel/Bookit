// import { Router } from "express";
// import Flight from "../models/Flight.js";
// import { sendEvent } from "../kafka/producer.js";

// const router = Router();

// /*
// ===========================================
//  CREATE FLIGHT  (POST /api/flights/create)
// ===========================================
// */
// router.post("/create", async (req, res) => {
//   try {
//     const {
//       flightNumber,
//       source,
//       destination,
//       flightDate,
//       departureTime,
//       arrivalTime,
//       basePrice,
//       seatConfig
//     } = req.body;

//     if (!flightNumber || !source || !destination || !flightDate || !departureTime || !arrivalTime) {
//       return res.status(400).json({ message: "Missing required fields" });
//     }

//     const newFlight = await Flight.create({
//       flightNumber,
//       source,
//       destination,
//       flightDate: new Date(flightDate),
//       departureTime,
//       arrivalTime,
//       basePrice,
//       seatConfig
//     });

//     // Kafka event
//     // await sendEvent("flight-events", {
//     //   type: "flight_created",
//     //   flightId: newFlight._id,
//     //   flightNumber: newFlight.flightNumber,
//     //   date: newFlight.flightDate
//     // });

//     await sendEvent("flight-events", {
//       type: "flight_created",
//       flightId: flight._id,
//       basePrice: flight.basePrice,
//       seatsTotal: flight.totalSeats
//     });



//     res.json({ message: "Flight created", flight: newFlight });

//   } catch (err) {
//     console.error("Flight Create Error:", err);
//     res.status(500).json({ message: "Server Error" });
//   }
// });

// /*
// ===========================================
//  GET ALL FLIGHTS (GET /api/flights/)
// ===========================================
// */
// router.get("/", async (req, res) => {
//   const flights = await Flight.find();
//   res.json(flights);
// });

// /*
// ===========================================
//  UPDATE FLIGHT (PUT /api/flights/:id)
// ===========================================
// */
// router.put("/:id", async (req, res) => {
//   try {
//     const flight = await Flight.findByIdAndUpdate(req.params.id, req.body, { new: true });
//     res.json(flight);
//   } catch (err) {
//     console.error("Update Error:", err);
//     res.status(500).json({ message: "Error updating flight" });
//   }
// });

// /*
// ===========================================
//  DELETE FLIGHT (DELETE /api/flights/:id)
// ===========================================
// */
// router.delete("/:id", async (req, res) => {
//   try {
//     await Flight.findByIdAndDelete(req.params.id);
//     res.json({ message: "Flight deleted" });
//   } catch (err) {
//     console.error("Delete Error:", err);
//     res.status(500).json({ message: "Error deleting flight" });
//   }
// });

// /*
// ===========================================
//  SEARCH FLIGHTS WITH DATE  
//  GET /api/flights/search?source=&destination=&date=
// ===========================================
// */
// router.get("/search", async (req, res) => {
//   try {
//     const { source, destination, date } = req.query;

//     if (!source || !destination || !date) {
//       return res.status(400).json({ message: "Missing parameters" });
//     }

//     // Create date range for entire day
//     const start = new Date(date);
//     start.setHours(0, 0, 0, 0);

//     const end = new Date(date);
//     end.setHours(23, 59, 59, 999);

//     const flights = await Flight.find({
//       source,
//       destination,
//       flightDate: { $gte: start, $lte: end }
//     });

//     res.json({ flights });

//   } catch (err) {
//     console.error("Search error:", err.message);
//     res.status(500).json({ message: "Error searching flights" });
//   }
// });

// export default router;









import { Router } from "express";
import Flight from "../models/Flight.js";
import { sendEvent } from "../kafka/producer.js";

const router = Router();

/*
===========================================
 CREATE FLIGHT  (POST /api/flights/create)
===========================================
*/
router.post("/create", async (req, res) => {
  try {
    const {
      flightNumber,
      source,
      destination,
      flightDate,
      departureTime,
      arrivalTime,
      basePrice,
      totalSeats
    } = req.body;

    if (!flightNumber || !source || !destination || !flightDate || !departureTime || !arrivalTime || !totalSeats) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const newFlight = await Flight.create({
      flightNumber,
      source,
      destination,
      flightDate: new Date(flightDate),
      departureTime,
      arrivalTime,
      basePrice,
      totalSeats
    });

    // SEND CLEAN KAFKA EVENT
    await sendEvent("flight-events", {
      type: "flight_created",
      flightId: newFlight._id,
      basePrice: newFlight.basePrice,
      seatsTotal: newFlight.totalSeats
    });

    res.json({ message: "Flight created", flight: newFlight });

  } catch (err) {
    console.error("Flight Create Error:", err);
    res.status(500).json({ message: "Server Error" });
  }
});

/*
===========================================
 GET ALL FLIGHTS
===========================================
*/
router.get("/", async (req, res) => {
  const flights = await Flight.find();
  res.json(flights);
});

/*
===========================================
 UPDATE FLIGHT
===========================================
*/
router.put("/:id", async (req, res) => {
  try {
    const flight = await Flight.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(flight);
  } catch (err) {
    console.error("Update Error:", err);
    res.status(500).json({ message: "Error updating flight" });
  }
});

/*
===========================================
 DELETE FLIGHT
===========================================
*/
router.delete("/:id", async (req, res) => {
  try {
    await Flight.findByIdAndDelete(req.params.id);
    res.json({ message: "Flight deleted" });
  } catch (err) {
    console.error("Delete Error:", err);
    res.status(500).json({ message: "Error deleting flight" });
  }
});

/*
===========================================
 SEARCH FLIGHTS WITH DATE
===========================================
*/
router.get("/search", async (req, res) => {
  try {
    const { source, destination, date } = req.query;

    if (!source || !destination || !date) {
      return res.status(400).json({ message: "Missing parameters" });
    }

    const start = new Date(date);
    start.setHours(0, 0, 0, 0);

    const end = new Date(date);
    end.setHours(23, 59, 59, 999);

    const flights = await Flight.find({
      source,
      destination,
      flightDate: { $gte: start, $lte: end }
    });

    res.json({ flights });

  } catch (err) {
    console.error("Search error:", err.message);
    res.status(500).json({ message: "Error searching flights" });
  }
});

export default router;
