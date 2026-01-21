import express from "express";
import { authMiddleware } from "../middlewares/auth.js";
import { roleMiddleware } from "../middlewares/roles.js";
import {
  reporteTrabajadorRango,
  reporteObraRango
} from "../services/reportes.service.js";

const router = express.Router();

/**
 * 📊 Reporte por trabajador (día, semana, mes, rango libre)
 * ?desde=2026-01-01&hasta=2026-01-31
 */
router.get(
  "/trabajador/:id",
  authMiddleware,
  roleMiddleware(["ADMIN", "INSPECTOR"]),
  async (req, res) => {
    const { id } = req.params;
    const { desde, hasta } = req.query;

    const data = await reporteTrabajadorRango(id, desde, hasta);
    res.json(data);
  }
);

/**
 * 🏗 Reporte por obra (día, semana, mes, rango libre)
 */
router.get(
  "/obra",
  authMiddleware,
  roleMiddleware(["ADMIN", "INSPECTOR"]),
  async (req, res) => {
    const { obra, desde, hasta } = req.query;

    const data = await reporteObraRango(obra, desde, hasta);
    res.json(data);
  }
);

export default router;
