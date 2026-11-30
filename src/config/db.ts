import { Pool } from "pg";
import config from "./index";

// Shared connection pool. Import it in a module's repository (or service) to run queries.
export const pool = new Pool({ connectionString: config.databaseUrl });
