import jwt from "jsonwebtoken";

export const verifyAuth = (req, res, next) => {
  const header = req.headers.authorization;

  if (!header) {
    return res.status(401).json({ message: "Auth required" });
  }

  const token = header.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // store user data
    next();

  } catch (err) {
    return res.status(401).json({ message: "Invalid token" });
  }
};
