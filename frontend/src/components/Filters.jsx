import { useState } from "react";

export default function Filters() {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [location, setLocation] = useState("");
  const [area, setArea] = useState("");

  const generatePDF = () => {
    const params = new URLSearchParams();

    if (from) params.append("from", from);
    if (to) params.append("to", to);
    if (location) params.append("location", location);
    if (area) params.append("area", area);

    window.open(
      `http://localhost:3001/consumables/report/pdf?${params.toString()}`,
      "_blank",
    );
  };

  const exportCSV = () => {
    const params = new URLSearchParams();

    if (from) params.append("from", from);
    if (to) params.append("to", to);
    if (location) params.append("location", location);
    if (area) params.append("area", area);

    window.open(
      `http://localhost:3001/consumables/report/csv?${params.toString()}`,
      "_blank",
    );
  };

  return (
    <div className="filters-container">
      <div className="filters-grid">
        {/* FECHAS */}
        <div className="filter-group">
          <label>Desde</label>
          <input
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
          />
        </div>

        <div className="filter-group">
          <label>Hasta</label>
          <input
            type="date"
            value={to}
            onChange={(e) => setTo(e.target.value)}
          />
        </div>

        {/* LOCALIDAD */}
        <div className="filter-group">
          <label>Localidad</label>
          <select onChange={(e) => setLocation(e.target.value)}>
            <option value="">Todas</option>
          </select>
        </div>

        {/* AREA */}
        <div className="filter-group">
          <label>Área</label>
          <select onChange={(e) => setArea(e.target.value)}>
            <option value="">Todas</option>
          </select>
        </div>
      </div>

      {/* BOTONES */}
      <div className="filters-actions">
        <button className="btn-secondary" onClick={exportCSV}>
          Exportar CSV
        </button>

        <button className="btn-primary" onClick={generatePDF}>
          Generar PDF
        </button>
      </div>
    </div>
  );
}
