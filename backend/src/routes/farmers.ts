import { Router } from "express";
import { FARMERS } from "../data/seedData.js";

export const farmersRouter = Router();

farmersRouter.get("/", (_req, res) => {
  res.json({ success: true, data: FARMERS });
});

farmersRouter.get("/:id", (req, res) => {
  const farmer = FARMERS.find(
    (f) => f.id === req.params.id || f.mobile === req.params.id
  );
  if (!farmer) {
    res.status(404).json({ success: false, error: "Farmer not found" });
    return;
  }
  res.json({ success: true, data: farmer });
});
