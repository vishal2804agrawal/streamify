import express, { json } from "express";
import dotenv from "dotenv";
import cors from "cors";
import cookieParser from "cookie-parser";

import authRoutes from "./routes/auth.route.js";
import userRoutes from "./routes/user.route.js";
import chatRoutes from "./routes/chat.route.js";
import { connectDB } from "./lib/db.js";

dotenv.config();
const app = express();
const PORT = process.env.PORT || 5001;

// convert json data into js object and sent into rerqust body jab login karte hai to client sent json request
app.use(express.json());
app.use(cookieParser());

// bhai cors use kiya hai axios library chalane kai liye
app.use(
  cors({
    origin: true,
    credentials: true, // allow frontend to send cookies
  }),
);

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/chat", chatRoutes);

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  connectDB();
});
