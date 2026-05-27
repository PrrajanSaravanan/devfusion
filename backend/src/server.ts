import "dotenv/config";
import { createApp } from "./app.js";
import { connectDB } from "./db/connect.js";

const PORT = Number(process.env.PORT) || 4000;

async function main() {
  await connectDB();
  const app = createApp();
  app.listen(PORT, () => {
    const publicUrl = process.env.PUBLIC_URL;
    const base = publicUrl ? publicUrl.replace(/\/$/, "") : `http://localhost:${PORT}`;
    console.log(`🚀  TalentStage API running on ${base}`);
    console.log(`    Health: ${base}/health`);
    console.log(`    API:    ${base}/api`);
  });
}

main().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
