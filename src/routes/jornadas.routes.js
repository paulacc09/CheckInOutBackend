import express from "express";
import {
  crearJornada,
  obtenerJornadas,
  desactivarJornada
} from "../services/jornadas.service.js";

import { authMiddleware } from "../middlewares/auth.middleware.js";
import { roleMiddleware } from "../middlewares/roles.middleware.js";

const router = express.Router();

// ➕ Crear / asignar jornada
router.post(
  "/",
  authMiddleware,
  roleMiddleware(["ADMIN", "ENCARGADO"]),
  async (req, res) => {
    const {
      trabajador_id,
      hora_entrada,
      hora_salida,
      dias_semana
    } = req.body;

    if (
      !trabajador_id ||
      !hora_entrada ||
      !hora_salida ||
      !dias_semana?.length
    ) {
      return res.status(400).json({
        error: "Datos incompletos"
      });
    }

    await crearJornada({
      trabajador_id,
      hora_entrada,
      hora_salida,
      dias_semana
    });

    res.status(201).json({
      mensaje: "Jornada asignada correctamente"
    });
  }
);

// 📋 Ver jornadas de un trabajador
router.get(
  "/:trabajadorId",
  authMiddleware,
  roleMiddleware(["ADMIN", "ENCARGADO"]),
  async (req, res) => {
    const jornadas = await obtenerJornadas(req.params.trabajadorId);
    res.json(jornadas);
  }
);

// ❌ Desactivar jornada
router.put(
  "/:jornadaId/desactivar",
  authMiddleware,
  roleMiddleware(["ADMIN"]),
  async (req, res) => {
    await desactivarJornada(req.params.jornadaId);
    res.json({ mensaje: "Jornada desactivada" });
  }
);

export default router;
