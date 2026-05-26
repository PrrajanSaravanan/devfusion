import { RequestHandler } from "express";

/** Short public cache for read-heavy list endpoints */
export function cachePublic(seconds = 30): RequestHandler {
  return (_req, res, next) => {
    res.set("Cache-Control", `public, max-age=${seconds}`);
    next();
  };
}
