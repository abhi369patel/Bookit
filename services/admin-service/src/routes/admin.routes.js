import { Router } from "express";

const router = Router();

router.get("/", (req, res) => {
  res.json({ message: "Service working!" });
});

export default router;
