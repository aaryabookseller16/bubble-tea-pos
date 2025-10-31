import { Pool } from 'pg';
import dotenv from 'dotenv';

dotenv.config();

console.log('DB_URL =', JSON.stringify(process.env.DB_URL));

export const pool = new Pool({
  connectionString: process.env.DB_URL
});
