import express from "express";
import cors from "cors";
import profileRoutes from "./routes/profileRoutes.js";
import eventRoutes from "./routes/eventRoutes.js";
import errorHandler from "./middleware/errorHandler.js";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Event Management API is running...");
});

// api routes
app.use("/api/profiles", profileRoutes);
app.use("/api/events", eventRoutes);

// handle errors
app.use(errorHandler);

export default app;
