import { useEffect, useState } from "react";
import axios from "axios";
import ConsumableModal from "./ConsumableModal";

const normalize = (text) => {
  return text
    .toLowerCase()
    .normalize("NFD") // separa acentos
    .replace(/[\u0300-\u036f]/g, ""); // los elimina
};

export default function Table() {
  const [data, setData] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedItem, setSelectedItem] = useState(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    setPage(1);
  }, [search]);

  useEffect(() => {
    axios
      .get(
        `http://localhost:3001/consumables?page=${page}&limit=10&search=${search}`,
      )
      .then((res) => {
        setData(res.data.data);
        setTotalPages(res.data.totalPages);
      });
  }, [page, search]);

  const filteredData = data;

  return (
    <div className="table-container">
      {/* HEADER */}
      <div className="table-header">
        <div>
          <h3>Inventario de Consumibles</h3>
          <span>{filteredData.length} items</span>
        </div>

        <input
          type="text"
          placeholder="Buscar consumible..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* TABLA */}
      <table>
        <thead>
          <tr>
            <th className="col-name">Consumible</th>
            <th>Stock Actual</th>
            <th>Stock Mínimo</th>
            <th>Estado</th>
            <th></th>
          </tr>
        </thead>

        <tbody>
          {filteredData.map((item) => (
            <tr key={item.id} onClick={() => setSelectedItem(item)}>
              <td className="col-name">{item.name}</td>
              <td>{item.real_stock}</td>
              <td>{item.min_amt || "-"}</td>
              <td>
                <span className={`badge ${item.status}`}>{item.status}</span>
              </td>
              <td>👁️</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="pagination">
        <button onClick={() => setPage((p) => Math.max(p - 1, 1))}>←</button>

        <span>
          Página {page} de {totalPages}
        </span>

        <button onClick={() => setPage((p) => Math.min(p + 1, totalPages))}>
          →
        </button>
      </div>
      {selectedItem && (
        <ConsumableModal
          item={selectedItem}
          onClose={() => setSelectedItem(null)}
        />
      )}
    </div>
  );
}
