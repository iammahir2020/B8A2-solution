import { readFile } from "node:fs/promises";
import { pool } from "../config/db";

async function migrate() {
    try {
        const sql = await readFile(new URL("./schema.sql", import.meta.url), "utf8");
        await pool.query(sql);
        console.log("Schema applied successfully");
    } catch (err) {
        console.error("Migration failed:", err);
        process.exitCode = 1;
    } finally {
        await pool.end();
    }
}

migrate();