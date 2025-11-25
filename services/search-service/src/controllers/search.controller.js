import { redis } from "../config/redis.js";
import { http } from "../utils/http.js";

export const searchFlights = async (req, res) => {
    try {
        const { source, destination, date } = req.query;

        if (!source || !destination || !date) {
            return res.status(400).json({ message: "Missing source, destination or date" });
        }

        const cacheKey = `search:${source}:${destination}:${date}`;

        // Check Redis Cache
        const cached = await redis.get(cacheKey);
        if (cached) {
            console.log("[Cache] HIT - Returning cached results for:", cacheKey);
            return res.json({ fromCache: true, flights: JSON.parse(cached) });
        }

        console.log("[Cache] MISS - Fetching new data...");


        // Fetch from Flight Service
        const flightsResp = await http.get(
            `${process.env.FLIGHT_SERVICE_URL}/api/flights/search`,
            { params: { source, destination, date } }
        );


        const flights = flightsResp.data.flights;

        // Fetch Pricing for each flight
        const enriched = [];
        for (let f of flights) {
            try {
                const priceResp = await http.get(
                    `${process.env.PRICING_SERVICE_URL}/api/pricing/get/${f._id}`
                );

                enriched.push({
                    flightId: f._id,
                    flightNumber: f.flightNumber,
                    source: f.source,
                    destination: f.destination,
                    flightDate: f.flightDate,
                    departureTime: f.departureTime,
                    arrivalTime: f.arrivalTime,
                    totalSeats: f.totalSeats,
                    price: priceResp.data.currentPrice
                }
                );

            } catch (e) {
                console.log("Price fetch failed for flight:", f._id);
            }
        }

        // Save to Redis
        await redis.set(cacheKey, JSON.stringify(enriched), "EX", 60);

        return res.json({ fromCache: false, flights: enriched });

    } catch (err) {
        console.error("Search Error:", err.message);
        return res.status(500).json({ message: "Search failed" });
    }
};
