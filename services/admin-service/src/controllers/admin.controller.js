import { http } from "../utils/http.js";

export const createFlight = async (req, res) => {
  try {
    const resp = await http.post(
      `${process.env.FLIGHT_SERVICE_URL}/api/flights/create`,
      req.body
    );

    return res.json({
      message: "Flight created via Admin Service",
      flight: resp.data.flight
    });

  } catch (err) {
    console.log("Admin Create Error:", err.message);
    return res.status(500).json({ message: "Admin failed to create flight" });
  }
};

export const updateFlight = async (req, res) => {
  try {
    const resp = await http.put(
      `${process.env.FLIGHT_SERVICE_URL}/api/flights/${req.params.id}`,
      req.body
    );

    return res.json({
      message: "Flight updated via Admin Service",
      flight: resp.data
    });

  } catch (err) {
    console.log("Admin Update Error:", err.message);
    return res.status(500).json({ message: "Admin failed to update flight" });
  }
};

export const deleteFlight = async (req, res) => {
  try {
    const resp = await http.delete(
      `${process.env.FLIGHT_SERVICE_URL}/api/flights/${req.params.id}`
    );

    return res.json({
      message: "Flight deleted via Admin Service"
    });

  } catch (err) {
    console.log("Admin Delete Error:", err.message);
    return res.status(500).json({ message: "Admin failed to delete flight" });
  }
};

export const listFlights = async (req, res) => {
  try {
    const resp = await http.get(
      `${process.env.FLIGHT_SERVICE_URL}/api/flights`
    );

    return res.json(resp.data);

  } catch (err) {
    console.log("Admin Fetch Error:", err.message);
    return res.status(500).json({ message: "Admin failed to fetch flights" });
  }
};
