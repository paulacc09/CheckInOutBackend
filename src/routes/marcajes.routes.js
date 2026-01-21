import express from "express";
import { pool } from "../database.js";

import { authMiddleware } from "../middlewares/auth.js";
import { roleMiddleware } from "../middlewares/roles.js";
import { permisoMarcaje } from "../middlewares/marcaje.middleware.js";
import { origenMarcajeMiddleware } from "../middlewares/origenMarcaje.middleware.js";
import { validarBiometrico } from "../middlewares/biometrico.middleware.js";
import { auditoriaMiddleware } from "../middlewares/auditoria.middleware.js";

const router = express.Router();

/**
 * 📌 MARCAJE MANUAL (USUARIOS DEL SISTEMA)
 * ADMIN / INSPECTOR / ENCARGADO
 */
router.post(
  "/manual",
  authMiddleware,
  roleMiddleware(["ADMIN", "INSPECTOR", "ENCARGADO"]),
  permisoMarcaje,
  auditoriaMiddleware("REGISTRO_MARCAJE_MANUAL"),
  async (req, res) => {
    try {
      const { trabajador_id } = req.body;

      if (!trabajador_id) {
        return res.status(400).json({ error: "trabajador_id requerido" });
      }

      // Último marcaje
      const [ultimoHoy] = await pool.query(
        `
        SELECT tipo
        FROM marcajes
        WHERE trabajador_id = ?
          AND fecha = CURDATE()
        ORDER BY hora DESC
        LIMIT 1
        `,
        [trabajador_id]
      );

      let tipo;

      if (ultimoHoy.length === 0) {
        tipo = "ENTRADA";
      } else if (ultimoHoy[0].tipo === "ENTRADA") {
        tipo = "SALIDA";
      } else {
        return res.status(409).json({
          error: "Ya existe entrada y salida para hoy"
        });
      }


      await pool.query(
        `
        INSERT INTO marcajes
        (trabajador_id, fecha, hora, tipo, origen)
        VALUES (?, CURDATE(), CURTIME(), ?, 'MANUAL')
        `,
        [trabajador_id, tipo]
      );

      res.status(201).json({
        mensaje: "Marcaje manual registrado",
        tipo
      });

    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Error al registrar marcaje" });
    }
  }
);

/**
 * 📌 MARCAJE DESDE BIOMÉTRICO
 * SOLO DISPOSITIVOS AUTORIZADOS
 */
router.post(
  "/biometrico",
  validarBiometrico,
  origenMarcajeMiddleware,
  auditoriaMiddleware("REGISTRO_MARCAJE_BIOMETRICO"),
  async (req, res) => {
    try {
      const { trabajador_id, fecha, hora } = req.body;

      if (!trabajador_id || !fecha || !hora) {
        return res.status(400).json({ error: "Datos incompletos" });
      }

      const [ultimoHoy] = await pool.query(
        `
        SELECT tipo
        FROM marcajes
        WHERE trabajador_id = ?
          AND fecha = ?
        ORDER BY hora DESC
        LIMIT 1
        `,
        [trabajador_id, fecha]
      );

      let tipo;

      if (ultimoHoy.length === 0) {
        tipo = "ENTRADA";
      } else if (ultimoHoy[0].tipo === "ENTRADA") {
        tipo = "SALIDA";
      } else {
        return res.status(409).json({
          error: "Marcaje duplicado detectado"
        });
      }

      await pool.query(
        `
        INSERT INTO marcajes
        (trabajador_id, fecha, hora, tipo, origen)
        VALUES (?, ?, ?, ?, ?)
        `,
        [trabajador_id, fecha, hora, tipo, req.origenMarcaje]
      );

      res.status(201).json({
        mensaje: "Marcaje biométrico registrado",
        tipo
      });

    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Error al registrar marcaje biométrico" });
    }
  }
);

/**
 * 📌 CONSULTAR MARCAJES DE UN TRABAJADOR
 */
router.get(
  "/trabajador/:id",
  authMiddleware,
  roleMiddleware(["ADMIN", "ENCARGADO", "INSPECTOR"]),
  async (req, res) => {
    const { id } = req.params;

    const [rows] = await pool.query(
      `
      SELECT fecha, hora, tipo, origen
      FROM marcajes
      WHERE trabajador_id = ?
      ORDER BY fecha DESC, hora DESC
      `,
      [id]
    );

    res.json(rows);
  }
);

export default router;
