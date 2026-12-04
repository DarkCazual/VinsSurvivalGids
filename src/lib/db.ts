import mysql from "mysql2/promise";

declare global {
  // eslint-disable-next-line no-var
  var __vsgPool: mysql.Pool | undefined;
  // eslint-disable-next-line no-var
  var __vsgSchemaReady: Promise<void> | undefined;
}

export function getPool(): mysql.Pool {
  if (!global.__vsgPool) {
    const host = process.env.DB_HOST || "127.0.0.1";
    const port = parseInt(process.env.DB_PORT || "3306", 10);
    const user = process.env.DB_USER;
    const password = process.env.DB_PASSWORD;
    const database = process.env.DB_NAME;

    if (!user || !database) {
      throw new Error(
        "Databaseconfiguratie ontbreekt. Stel DB_HOST, DB_USER, DB_PASSWORD en DB_NAME in via .env.local op je Plesk VPS."
      );
    }

    global.__vsgPool = mysql.createPool({
      host,
      port,
      user,
      password,
      database,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      charset: "utf8mb4",
    });
  }
  return global.__vsgPool;
}

/**
 * Maakt de benodigde tabellen automatisch aan bij de eerste database-aanroep,
 * zodat je nooit handmatig SQL hoeft te draaien in phpMyAdmin.
 */
export async function ensureSchema(): Promise<void> {
  if (!global.__vsgSchemaReady) {
    global.__vsgSchemaReady = (async () => {
      const pool = getPool();

      await pool.execute(`
        CREATE TABLE IF NOT EXISTS users (
          id VARCHAR(36) NOT NULL PRIMARY KEY,
          email VARCHAR(255) NOT NULL UNIQUE,
          name VARCHAR(255) NULL,
          password_hash VARCHAR(255) NULL,
          google_id VARCHAR(255) NULL UNIQUE,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
      `);

      await pool.execute(`
        CREATE TABLE IF NOT EXISTS user_progress (
          user_id VARCHAR(36) NOT NULL PRIMARY KEY,
          h1_data LONGTEXT NULL,
          h2_data LONGTEXT NULL,
          h3_data LONGTEXT NULL,
          h5_data LONGTEXT NULL,
          brand_name VARCHAR(255) NULL,
          custom_style_active TINYINT(1) NOT NULL DEFAULT 0,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
          CONSTRAINT fk_user_progress_user
            FOREIGN KEY (user_id) REFERENCES users(id)
            ON DELETE CASCADE
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
      `);

      // Veilige automatische migratie voor bestaande Plesk-databases zonder h5_data kolom
      const [h5Col] = await pool.execute<mysql.RowDataPacket[]>(
        `SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS
         WHERE TABLE_SCHEMA = DATABASE()
           AND TABLE_NAME = 'user_progress'
           AND COLUMN_NAME = 'h5_data'`
      );
      if (h5Col.length === 0) {
        await pool.execute(
          `ALTER TABLE user_progress ADD COLUMN h5_data LONGTEXT NULL AFTER h3_data`
        );
      }
    })().catch((err) => {
      // Reset zodat een volgende poging opnieuw kan initialiseren na een tijdelijke fout
      global.__vsgSchemaReady = undefined;
      throw err;
    });
  }
  return global.__vsgSchemaReady;
}
