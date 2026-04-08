const db = require("../db").default;

exports.getKPIs = async () => {
  const [consumption] = await db.query(`
  SELECT COUNT(*) as total
  FROM consumables_users
  WHERE created_at >= DATE_FORMAT(
    (SELECT MAX(created_at) FROM consumables_users),
    '%Y-%m-01'
  )
`);

  const [stock] = await db.query(`
  SELECT SUM(c.qty - IFNULL(m.total, 0)) as total
  FROM consumables c
  LEFT JOIN (
    SELECT consumable_id, COUNT(*) as total
    FROM consumables_users
    GROUP BY consumable_id
  ) m ON c.id = m.consumable_id
  WHERE c.deleted_at IS NULL
`);

  const [alerts] = await db.query(`
  SELECT COUNT(*) as total
  FROM (
    SELECT 
      c.id,
      (c.qty - IFNULL(m.total, 0)) as real_stock,
      c.min_amt
    FROM consumables c
    LEFT JOIN (
      SELECT consumable_id, COUNT(*) as total
      FROM consumables_users
      GROUP BY consumable_id
    ) m ON c.id = m.consumable_id where c.deleted_at IS NULL
  ) t
  WHERE real_stock <= min_amt
`);

  const [top] = await db.query(`
  SELECT c.name, COUNT(cu.id) as total
  FROM consumables_users cu
  JOIN consumables c ON cu.consumable_id = c.id
  WHERE c.deleted_at IS NULL
  GROUP BY cu.consumable_id, c.name
  ORDER BY total DESC
  LIMIT 1
`);

  return {
    consumption: consumption[0].total,
    stock: stock[0].total,
    alerts: alerts[0].total,
    top: top[0],
  };
};
