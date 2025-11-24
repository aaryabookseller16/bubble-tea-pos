// server/api/auth.js
import * as db from "../db/pool.js";
const pool = db.pool || db.default;
import jwt from "jsonwebtoken";
import { OAuth2Client } from "google-auth-library";

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
if (!process.env.GOOGLE_CLIENT_ID || !process.env.JWT_SECRET) {
  console.error("Missing GOOGLE_CLIENT_ID or JWT_SECRET in server/.env");
}

export async function handleAuth(req, res) {
  if (req.method !== "POST") {
    res.writeHead(405, { "Content-Type": "application/json" });
    return res.end(JSON.stringify({ error: "Method Not Allowed" }));
  }

  let body = "";
  req.on("data", chunk => (body += chunk));

  req.on("end", async () => {
    try {
      const { credential } = JSON.parse(body || "{}");
      if (!credential) {
        res.writeHead(400, { "Content-Type": "application/json" });
        return res.end(JSON.stringify({ error: "Missing credential" }));
      }

      // Verify Google token
      const ticket = await client.verifyIdToken({
        idToken: credential,
        audience: process.env.GOOGLE_CLIENT_ID,
      });

      const payload = ticket.getPayload();
      if (!payload || !payload.email) {
        res.writeHead(401, { "Content-Type": "application/json" });
        return res.end(JSON.stringify({ error: "Google token missing email" }));
      }
      const email = payload.email;

      // Lookup employee by email
      const { rows } = await pool.query(
        'SELECT id, name, "isManager" FROM employee WHERE email = $1',
        [email]
      );

      if (rows.length === 0) {
        res.writeHead(403, { "Content-Type": "application/json" });
        return res.end(JSON.stringify({ error: "Not an employee" }));
      }

      const { id, name, isManager } = rows[0];
      const role = isManager ? "manager" : "cashier";

      // Issue JWT
      const token = jwt.sign(
        { id, email, name, role, isManager },
        process.env.JWT_SECRET,
        { expiresIn: "8h" }
      );

      res.writeHead(200, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({ token, role, name, email }));
    } catch (err) {
      console.error("AUTH ERROR:", err);
      res.writeHead(401, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({ error: "Invalid Google token" }));
    }
  });
}