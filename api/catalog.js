import { neon } from "@neondatabase/serverless";
import { handler } from "../server/catalog.mjs";
export default async function catalog(req, res) {
  const query = (text, params) =>
    neon(process.env.DATABASE_URL).query(text, params);
  return handler(query, process.env.ADMIN_PASSWORD)(req, res);
}
