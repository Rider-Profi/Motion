import { neon } from "@neondatabase/serverless";

export function neonQuery(url = process.env.DATABASE_URL) {
  if (!url) throw new Error("Missing DATABASE_URL for Neon Postgres.");
  const sql = neon(url);
  return (text, params) => sql.query(text, params);
}
