/**
 * Sakeenah API Server
 * Hono-based REST API for wedding invitations
 */

import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger } from "hono/logger";
import { zValidator } from "@hono/zod-validator";

// Feature routes
import { invitationRoutes } from "./features/invitation/index.js";
import { wishesRoutes } from "./features/wishes/index.js";
import { uidParamSchema } from "./schemas.js";
import { getDbClient } from "./lib/db-client.js";

// Create main app
const app = new Hono();

// ============ Middleware ============

app.use("*", logger());

app.use(
  "*",
  cors({
    origin: "*",
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowHeaders: ["Content-Type", "Authorization"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
    credentials: true,
  }),
);

// ============ API Sub-App ============
const api = new Hono();

// Invitation routes: /api/invitation/:uid
api.route("/invitation", invitationRoutes);

// Wishes routes: /api/:uid/wishes/*
api.route("/:uid/wishes", wishesRoutes);

// Stats route
api.get("/:uid/stats", zValidator("param", uidParamSchema), async (c) => {
  const { uid } = c.req.valid("param");

  try {
    const pool = await getDbClient(c);
    // Gunakan parameterized query $1 untuk keamanan
    const result = await pool.query(
      `SELECT
          COUNT(*) FILTER (WHERE attendance = 'ATTENDING') as attending,
          COUNT(*) FILTER (WHERE attendance = 'NOT_ATTENDING') as not_attending,
          COUNT(*) FILTER (WHERE attendance = 'MAYBE') as maybe,
          COUNT(*) as total
       FROM wishes
       WHERE invitation_uid = $1`,
      [uid],
    );

    return c.json({ success: true, data: result.rows[0] });
  } catch (error) {
    console.error("Error fetching stats:", error);
    // Return JSON error standar biar frontend ga bingung
    return c.json({ success: false, error: "Internal server error" }, 500);
  }
});

// ============ Mount API Routes ============
// Pasang sub-app 'api' ke path '/api' di app utama
app.route("/api", api);

// Root path check (Optional: buat ngecek server nyala doang)
app.get("/", (c) => c.json({ message: "Sakeenah API is running! 🚀" }));

// ============ Export ============
export default app;
