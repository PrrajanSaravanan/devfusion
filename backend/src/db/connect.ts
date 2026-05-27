import dns from "node:dns";
import mongoose from "mongoose";

export async function connectDB(): Promise<void> {
  const uri = process.env.MONGODB_URI;
  const allowMemory = process.env.USE_IN_MEMORY_DB === "true";

  if (uri?.startsWith("mongodb+srv://") && process.platform === "win32") {
    dns.setServers(
      process.env.DNS_SERVERS?.split(",").map((s) => s.trim()) ?? [
        "8.8.8.8",
        "1.1.1.1",
      ]
    );
  }

  mongoose.connection.on("connected", () =>
    console.log("✅  MongoDB connected:", mongoose.connection.name)
  );
  mongoose.connection.on("error", (err) =>
    console.error("❌  MongoDB error:", err)
  );

  const connectOpts = {
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 8_000,
  };

  if (uri) {
    try {
      await mongoose.connect(uri, connectOpts);
      return;
    } catch (err) {
      if (!allowMemory) throw err;
      console.warn("⚠️  Failed to connect to MONGODB_URI, falling back to in-memory DB.");
      console.warn(err);
    }
  } else if (!allowMemory) {
    throw new Error("MONGODB_URI is not set (set USE_IN_MEMORY_DB=true to use in-memory DB)");
  }

  const { MongoMemoryServer } = await import("mongodb-memory-server");
  const mem = await MongoMemoryServer.create();
  const memUri = mem.getUri();
  await mongoose.connect(memUri, connectOpts);
}
