import dotenv from "dotenv";
import app from "./index.js";
import connectDB from "./config/db.js";

dotenv.config();

const PORT = process.env.PORT;

// connect to database and start
const startServer = async () => {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
};

startServer();
