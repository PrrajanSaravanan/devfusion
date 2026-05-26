import express from "express";
import compression from "compression";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import routes from "./routes/index.js";
import { notFound, errorHandler } from "./middleware/error.js";

function getAllowedOrigins(): string[] {
  const raw = process.env.CLIENT_ORIGIN;
  if (!raw) return ["http://localhost:5173"];
  return raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

export function createApp() {
  const app = express();

  // ── Security ──────────────────────────────────────────────────────────────────
  app.use(helmet());
  app.use(compression());
  app.use(
    cors({
      origin: (origin, cb) => {
        const allowed = getAllowedOrigins();
        // allow non-browser clients (curl/postman) with no Origin header
        if (!origin) return cb(null, true);
        // Dev quality-of-life: Vite may hop ports (8080→8081, etc.)
        if (
          process.env.NODE_ENV !== "production" &&
          /^https?:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin)
        ) {
          return cb(null, true);
        }
        if (allowed.includes("*")) return cb(null, true);
        if (allowed.includes(origin)) return cb(null, true);
        return cb(null, false);
      },
      credentials: true,
    })
  );

  // ── Logging ───────────────────────────────────────────────────────────────────
  if (process.env.NODE_ENV === "production") {
    app.use(morgan("tiny"));
  }

  // ── Parsing ───────────────────────────────────────────────────────────────────
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // ── Health check ──────────────────────────────────────────────────────────────
  app.get("/health", (_req, res) => {
    res.json({ status: "ok", env: process.env.NODE_ENV });
  });

  // ── API routes ────────────────────────────────────────────────────────────────
  app.use("/api", routes);

  // ── Error handling ────────────────────────────────────────────────────────────
  app.use(notFound);
  app.use(errorHandler);

  return app;
}
