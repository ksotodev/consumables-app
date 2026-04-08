import { useEffect, useState } from "react";
import axios from "axios";
import Table from "../components/Table";
import Filters from "../components/Filters";

export default function Dashboard() {
  const [kpis, setKpis] = useState(null);

  useEffect(() => {
    axios.get("http://localhost:3001/kpis").then((res) => setKpis(res.data));
  }, []);

  if (!kpis) return <p>Cargando...</p>;

  return (
    <div>
      <div style={{ display: "flex", gap: "20px", marginBottom: "20px" }}>
        <div className="card red">
          <span style={{ opacity: 0.7 }}>Consumo mensual</span>
          <h1>{kpis.consumption}</h1>
          <small>Unidades consumidas este mes</small>
        </div>

        <div className="card green">
          <span style={{ opacity: 0.7 }}>Stock total</span>
          <h1>{kpis.stock}</h1>
          <small>Unidades en inventario</small>
        </div>

        <div className="card yellow">
          <span style={{ opacity: 0.7 }}>Alertas</span>
          <h1>{kpis.alerts}</h1>
          <small>Artículos bajo mínimo</small>
        </div>

        <div className="card red">
          <span style={{ opacity: 0.7 }}>Mayor consumo</span>
          <h2 style={{ fontSize: "16px" }}>{kpis.top?.name || "Sin datos"}</h2>
          <small>Artículo más utilizado</small>
        </div>
      </div>

      <Filters />

      <Table />
    </div>
  );
}
