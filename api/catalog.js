import { neonQuery } from "../server/neon-query.mjs";
import { handler } from "../server/catalog.mjs";
export default async function catalog(req, res) {
  const query = (text, params) => neonQuery()(text, params);
  return handler(query, process.env.ADMIN_PASSWORD)(req, res);
}
