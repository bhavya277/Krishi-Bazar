import { Router } from "express";
import { MANDI_PRICES } from "../data/seedData.js";

export const mandiPricesRouter = Router();

mandiPricesRouter.get("/", (_req, res) => {
  res.json({ success: true, data: MANDI_PRICES });
});

mandiPricesRouter.get("/:commodity/:district", (req, res) => {
  const { commodity, district } = req.params;
  const prices = MANDI_PRICES.filter(
    (p) =>
      p.commodity === commodity &&
      p.district.toLowerCase() === district.toLowerCase()
  ).sort((a, b) => b.date.localeCompare(a.date));
  res.json({ success: true, commodity, district, data: prices });
});
