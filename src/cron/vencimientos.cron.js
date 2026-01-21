import cron from "node-cron";
import { revisarVencimientos } from "../services/vencimientos.service.js";

export function iniciarCronVencimientos() {
  cron.schedule("0 7 * * *", async () => {
    try {
      console.log("⏰ Ejecutando cron de vencimientos...");
      await revisarVencimientos();
    } catch (error) {
      console.error("Error en cron de vencimientos:", error);
    }
  });
}
