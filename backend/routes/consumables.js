import PDFDocument from "pdfkit";

import express from "express";
import db from "../db.js";
const router = express.Router();

router.get("/", async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const search = req.query.search || "";

  const offset = (page - 1) * limit;

  const searchQuery = `%${search}%`;

  const [data] = await db.query(
    `
  SELECT *
FROM (
  SELECT 
    c.id,
    c.name,
    c.qty,
    c.min_amt,

    IFNULL(m.total, 0) as total_movements,

    (c.qty - IFNULL(m.total, 0)) as real_stock,

    CASE 
      WHEN (c.qty - IFNULL(m.total, 0)) <= 0 THEN 'critico'
      WHEN (c.qty - IFNULL(m.total, 0)) <= c.min_amt THEN 'bajo'
      ELSE 'normal'
    END as status,

    ROW_NUMBER() OVER (
      PARTITION BY c.name 
      ORDER BY IFNULL(m.total, 0) DESC, c.id ASC
    ) as rn

  FROM consumables c

  LEFT JOIN (
    SELECT consumable_id, COUNT(*) as total
    FROM consumables_users
    GROUP BY consumable_id
  ) m ON c.id = m.consumable_id

  WHERE 
    c.deleted_at IS NULL
    AND c.name COLLATE utf8mb4_unicode_ci LIKE ?
) t

WHERE rn = 1
LIMIT ? OFFSET ?
`,
    [searchQuery, limit, offset],
  );

  const [count] = await db.query(
    `
  SELECT COUNT(*) as total
  FROM consumables
  WHERE 
    deleted_at IS NULL
    AND name COLLATE utf8mb4_unicode_ci LIKE ?
`,
    [searchQuery],
  );

  res.json({
    data,
    total: count[0].total,
    page,
    totalPages: Math.ceil(count[0].total / limit),
  });
});

router.get("/:id/movements", async (req, res) => {
  const { id } = req.params;

  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 5;

  const offset = (page - 1) * limit;

  const [data] = await db.query(
    `
    SELECT 
      cu.id,
      cu.created_at,
      cu.note,
      COALESCE(u.display_name, CONCAT(u.first_name, ' ', u.last_name)) as user_name
    FROM consumables_users cu
    LEFT JOIN users u ON cu.assigned_to = u.id
    WHERE cu.consumable_id = ?
    ORDER BY cu.created_at DESC
    LIMIT ? OFFSET ?
  `,
    [id, limit, offset],
  );

  const [count] = await db.query(
    `
    SELECT COUNT(*) as total
    FROM consumables_users
    WHERE consumable_id = ?
  `,
    [id],
  );

  res.json({
    data,
    total: count[0].total,
    page,
    totalPages: Math.max(1, Math.ceil(count[0].total / limit)),
  });
});

router.get("/:id/stats", async (req, res) => {
  const { id } = req.params;

  const [stats] = await db.query(
    `
    SELECT 
      COUNT(*) as total_movements,
      MAX(created_at) as last_movement
    FROM consumables_users
    WHERE consumable_id = ?
  `,
    [id],
  );

  res.json(stats[0]);
});

router.get("/report/pdf", async (req, res) => {
  const { from, to, location, area } = req.query;

  let conditions = `c.deleted_at IS NULL`;
  let params = [];

  if (from) {
    conditions += ` AND cu.created_at >= ?`;
    params.push(from);
  }

  if (to) {
    conditions += ` AND cu.created_at <= ?`;
    params.push(to);
  }

  if (location) {
    conditions += ` AND cu.location_id = ?`;
    params.push(location);
  }

  if (area) {
    conditions += ` AND cu.area_id = ?`;
    params.push(area);
  }

  const [data] = await db.query(
    `
    SELECT 
      c.name,
      COUNT(cu.id) as total_entregado
    FROM consumables c
    LEFT JOIN consumables_users cu 
      ON cu.consumable_id = c.id
    WHERE ${conditions}
    GROUP BY c.id
    ORDER BY total_entregado DESC
  `,
    params,
  );

  // 📄 Crear PDF
  const doc = new PDFDocument();

  res.setHeader("Content-Type", "application/pdf");
  res.setHeader(
    "Content-Disposition",
    "attachment; filename=reporte_consumibles.pdf",
  );

  doc.pipe(res);

  // 🧾 Título
  doc.fontSize(18).text("Reporte de Consumibles", { align: "center" });

  doc.moveDown();

  // 🧾 Filtros
  doc.fontSize(10).text(`Desde: ${from || "Todos"}`);
  doc.text(`Hasta: ${to || "Todos"}`);
  doc.text(`Localidad: ${location || "Todas"}`);
  doc.text(`Área: ${area || "Todas"}`);

  doc.moveDown();

  // 🧾 Tabla simple
  data.forEach((item) => {
    doc.fontSize(12).text(`${item.name} - Entregado: ${item.total_entregado}`);
  });

  doc.end();
});

router.get("/report/csv", async (req, res) => {
  const { from, to, location, area } = req.query;

  let conditions = `c.deleted_at IS NULL`;
  let params = [];

  if (from) {
    conditions += ` AND cu.created_at >= ?`;
    params.push(from);
  }

  if (to) {
    conditions += ` AND cu.created_at <= ?`;
    params.push(to);
  }

  if (location) {
    conditions += ` AND cu.location_id = ?`;
    params.push(location);
  }

  if (area) {
    conditions += ` AND cu.area_id = ?`;
    params.push(area);
  }

  const [data] = await db.query(
    `
    SELECT 
      c.name,
      COUNT(cu.id) as entregado,
      c.qty as stock_inicial,
      (c.qty - COUNT(cu.id)) as stock_actual,
      c.min_amt
    FROM consumables c
    LEFT JOIN consumables_users cu 
      ON cu.consumable_id = c.id
    WHERE ${conditions}
    GROUP BY c.id
    ORDER BY entregado DESC
  `,
    params,
  );

  // 🧾 Crear CSV
  let csv = "Consumible,Stock Inicial,Entregado,Stock Actual,Stock Minimo\n";

  data.forEach((row) => {
    csv += `"${row.name}",${row.stock_inicial},${row.entregado},${row.stock_actual},${row.min_amt}\n`;
  });

  // 📤 headers
  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader(
    "Content-Disposition",
    "attachment; filename=reporte_consumibles.csv",
  );

  res.send(csv);
});

export default router;
