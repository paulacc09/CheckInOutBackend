import cron from "node-cron";
import { pool } from "../database.js";
import { calcularJornadaReal } from "../services/jornadasReales.service.js";

cron.schedule("0 23 * * *", async () => {
  const [trabajadores] = await pool.query(
    "SELECT trabajador_id FROM trabajadores WHERE activo = 1"
  );

  const hoy = new Date().toISOString().split("T")[0];

  for (const t of trabajadores) {
    await calcularJornadaReal(t.trabajador_id, hoy);
  }

  console.log("✅ Jornadas reales calculadas");
});
