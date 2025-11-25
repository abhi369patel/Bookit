import axios from "axios";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";

export const adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;
    console.log("Admin Login Attempt:", req.body);

    if (!email || !password)
      return res.status(400).json({ message: "Email and password required" });

    // Fetch user from auth-service
    const resp = await axios.post(
      `${process.env.AUTH_SERVICE_URL}/api/auth/getUserByEmail`,
      { email }
    );

    const user = resp.data.user;
    if (!user)
      return res.status(404).json({ message: "Admin not found" });

    if (user.role !== "admin")
      return res.status(403).json({ message: "Not an admin" });

    const valid = await bcrypt.compare(password, user.password);
    if (!valid)
      return res.status(401).json({ message: "Invalid credentials" });

    // Generate JWT
    const token = jwt.sign(
      {
        id: user._id,
        email: user.email,
        role: "admin"
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    return res.json({
      message: "Admin login successful",
      token
    });

  } catch (err) {
    console.log("Admin Login Error:", err.message);
    return res.status(500).json({ message: "Login failed" });
  }
};
