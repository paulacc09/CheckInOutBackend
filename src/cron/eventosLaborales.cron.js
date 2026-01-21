import cron from "node-cron";
import { pool } from "../database.js";
import { evaluarJornada } from "../services/eventosLaborales.service.js";

cron.schedule("30 23 * * *", async () => {

  const hoy = new Date().toISOString().split("T")[0];

  const [trabajadores] = await pool.query(
    "SELECT trabajador_id FROM trabajadores WHERE activo = 1"
  );

  for (const t of trabajadores) {
    await evaluarJornada(t.trabajador_id, hoy);
  }

  console.log("✅ Eventos laborales calculados");
});
