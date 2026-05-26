import "dotenv/config";
import { createApp } from "./app.js";
import { connectDB } from "./db/connect.js";

const PORT = Number(process.env.PORT) || 4000;

async function main() {
  await connectDB();
  const app = createApp();
  app.listen(PORT, () => {
    console.log(`🚀  TalentStage API running on http://localhost:${PORT}`);
    console.log(`    Health: http://localhost:${PORT}/health`);
    console.log(`    Docs:   http://localhost:${PORT}/api`);
  });
}

main().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
