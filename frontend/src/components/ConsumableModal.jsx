import axios from "axios";
import { useEffect, useState } from "react";

export default function ConsumableModal({ item, onClose }) {
  const [movements, setMovements] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    if (!item) return;

    axios
      .get(
        `http://localhost:3001/consumables/${item.id}/movements?page=${page}&limit=5`,
      )
      .then((res) => {
        setMovements(res.data.data);
        setTotalPages(res.data.totalPages);
      });
  }, [item, page]);

  useEffect(() => {
    setPage(1);
  }, [item]);

  useEffect(() => {
    if (!item) return;

    axios
      .get(`http://localhost:3001/consumables/${item.id}/stats`)
      .then((res) => setStats(res.data));
  }, [item]);

  if (!item) return null;

  console.log("SELECTED ITEM:", item);
  return (
    <div className="modal-overlay">
      <div className="modal">
        {/* HEADER */}
        <div className="modal-header">
          <h2>{item.name}</h2>
          <button onClick={onClose}>✕</button>
        </div>

        {/* ESTADO */}
        <div className="status-banner">
          <span>Estado del stock: </span>
          <strong className={item.status}>{item.status}</strong>
        </div>

        {/* KPIs */}
        <div className="modal-kpis">
          <div className="kpi-box">
            <span>Disponible</span>
            <h3>{item.real_stock}</h3>
          </div>

          <div className="kpi-box">
            <span>Mínimo</span>
            <h3>{item.min_amt || "-"}</h3>
          </div>

          <div className="kpi-box">
            <span>Entregado</span>
            <h3>{stats?.total_movements || 0}</h3>
          </div>

          <div className="kpi-box">
            <span>Último movimiento</span>
            <h3>
              {stats?.last_movement
                ? new Date(stats.last_movement).toLocaleDateString()
                : "-"}
            </h3>
          </div>
        </div>

        {/* MOVIMIENTOS */}
        <div className="movements-section">
          <h4>Movimientos</h4>

          <table className="movements-table">
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Usuario</th>
                <th>Nota</th>
              </tr>
            </thead>

            <tbody>
              {movements.length === 0 ? (
                <tr>
                  <td colSpan="3" style={{ textAlign: "center", opacity: 0.6 }}>
                    No hay movimientos para este consumible
                  </td>
                </tr>
              ) : (
                movements.map((m) => (
                  <tr key={m.id}>
                    <td>{new Date(m.created_at).toLocaleDateString()}</td>
                    <td>{m.user_name || "Sin usuario"}</td>
                    <td>{m.note || "-"}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>

          {/* PAGINATION */}
          {movements.length > 0 && (
            <div className="pagination">
              <button onClick={() => setPage((p) => Math.max(p - 1, 1))}>
                ←
              </button>

              <span>
                {page} / {totalPages}
              </span>

              <button
                onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
              >
                →
              </button>
            </div>
          )}
        </div>

        {/* FILTERS */}
        {/* <div className="modal-filters">
          <h4>Filtrar entregas</h4>

          <div className="filters-row">
            <input type="date" />
            <input type="date" />

            <select>
              <option>Todas las localidades</option>
            </select>

            <select>
              <option>Todas las áreas</option>
            </select>
          </div>
        </div> */}
      </div>
    </div>
  );
}
