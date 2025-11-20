/**
 * This pool is used to establish connections to the database.
 * It is used throughout /api functions.
 * 
 * Author: Henry Hoover
 */

import { Pool } from 'pg';
import dotenv from 'dotenv';

dotenv.config();

export const pool = new Pool({
  connectionString: process.env.DB_URL
});
