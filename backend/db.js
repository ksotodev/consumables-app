import { createPool } from "mysql2/promise";

const pool = createPool({
  host: "localhost",
  user: "kath_user",
  password: "password123",
  database: "consumables_db",
});

export default pool;
