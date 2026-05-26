import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import routes from "./routes/index.js";
import { notFound, errorHandler } from "./middleware/error.js";

export function createApp() {
  const app = express();

  // ── Security ──────────────────────────────────────────────────────────────────
  app.use(helmet());
  app.use(
    cors({
      origin: process.env.CLIENT_ORIGIN ?? "http://localhost:5173",
      credentials: true,
    })
  );

  // ── Logging ───────────────────────────────────────────────────────────────────
  if (process.env.NODE_ENV !== "test") {
    app.use(morgan("dev"));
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
