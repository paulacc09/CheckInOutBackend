import express from "express";
import { pool } from "../database.js";

import { authMiddleware } from "../middlewares/auth.middleware.js";
import { roleMiddleware } from "../middlewares/roles.middleware.js";

const router = express.Router();

router.post(
  "/",
  authMiddleware,
  roleMiddleware(["ADMIN", "ENCARGADO"]),
  async (req, res) => {
    try {
      const {
        trabajador_id,
        tipo,
        fecha_realizacion,
        fecha_vencimiento,
        entidad
      } = req.body;

      // Validaciones básicas
      if (
        !trabajador_id ||
        !tipo ||
        !fecha_realizacion ||
        !fecha_vencimiento
      ) {
        return res.status(400).json({
          error: "Faltan datos obligatorios"
        });
      }

      await pool.query(
        `
        INSERT INTO certificaciones_trabajador
        (trabajador_id, tipo, fecha_realizacion, fecha_vencimiento, entidad)
        VALUES (?, ?, ?, ?, ?)
        `,
        [
          trabajador_id,
          tipo,
          fecha_realizacion,
          fecha_vencimiento,
          entidad
        ]
      );

      res.status(201).json({
        mensaje: "Certificación registrada correctamente"
      });

    } catch (error) {
      console.error(error);
      res.status(500).json({
        error: "Error al registrar certificación"
      });
    }
  }
);

