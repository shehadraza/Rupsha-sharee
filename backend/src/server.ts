
import "dotenv/config";

import app from "./app.js";
import connectDatabase from "./config/database.js";

const PORT = Number(process.env.PORT || 5000);

const startServer = async (): Promise<void> => {
  try {
    await connectDatabase();

    app.listen(PORT, () => {
      console.log(`RUPSHA API running on port ${PORT}.`);
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Server startup failed.";

    console.error(message);
    process.exit(1);
  }
};

void startServer();
