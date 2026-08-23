import { Router } from "express";
import { BUYERS } from "../data/seedData.js";

export const buyersRouter = Router();

buyersRouter.get("/", (_req, res) => {
  res.json({ success: true, data: BUYERS });
});

buyersRouter.get("/:id", (req, res) => {
  const buyer = BUYERS.find((b) => b.id === req.params.id);
  if (!buyer) {
    res.status(404).json({ success: false, error: "Buyer not found" });
    return;
  }
  res.json({ success: true, data: buyer });
});
