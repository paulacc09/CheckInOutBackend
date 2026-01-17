import express from "express";
import { pool } from "../database.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import { roleMiddleware } from "../middlewares/roles.middleware.js";
import { generarPDFAsistencia } from "../utils/pdf.js";
import { generarCSVAsistencia } from "../utils/csv.js";

const router = express.Router();

// 📊 ASISTENCIA POR OBRAS
router.get(
  "/asistencia",
  authMiddleware,
  roleMiddleware(["ADMIN", "INSPECTOR"]),
  async (req, res) => {

    const { obra, desde, hasta, formato = "json" } = req.query;

    if (!obra) {
      return res.status(400).json({ error: "Debe indicar una obra" });
    }

    const obras = obra.split(",");

    const [rows] = await pool.query(
      `
      SELECT o.nombre AS obra, t.nombres, t.apellidos,
             m.fecha, m.hora, m.tipo
      FROM marcajes m
      JOIN trabajadores t ON t.trabajador_id = m.trabajador_id
      JOIN obras o ON o.obra_id = t.obra_id
      WHERE t.obra_id IN (?)
      `,
      [obras]
    );

    if (formato === "pdf") return generarPDFAsistencia(rows, res);
    if (formato === "csv") return generarCSVAsistencia(rows, res);

    res.json(rows);
  }
);

export default router;
