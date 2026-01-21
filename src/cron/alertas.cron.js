import cron from "node-cron";
import { alertarAusencias } from "../services/alertas.service.js";

export function iniciarCronAlertas() {
  cron.schedule("0 8 * * *", async () => {
    const hoy = new Date().toISOString().slice(0, 10);
    await alertarAusencias(hoy);
  });
}
