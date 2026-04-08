import express from "express";
import cors from "cors";

import consumablesRoutes from "./routes/consumables.js";
import { getKPIs } from "./services/kpiService.js";
// const { getKPIs } = require("./services/kpiService");

const app = express();
app.use(cors());
app.use(express.json());

// KPIs
app.get("/kpis", async (req, res) => {
  const data = await getKPIs();
  res.json(data);
});

// Tabla
app.use("/consumables", consumablesRoutes);

app.listen(3001, () => {
  console.log("Backend corriendo en http://localhost:3001");
});
