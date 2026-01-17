import mysql from "mysql2/promise";

export const pool = mysql.createPool({
  host: "localhost",
  user: "root",
  password: "Sol241109+",
  database: "MegaConstruccionesJimenezDB",
  waitForConnections: true,
  connectionLimit: 10
});
