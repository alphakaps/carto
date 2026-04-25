import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { rateLimit } from "./middleware/auth";
import authRoutes from "./routes/auth.routes";
import usersRoutes from "./routes/users.routes";
import featuresRoutes from "./routes/features.routes";

const app = express();

app.use(helmet());
const allowedOrigins = (process.env.CORS_ORIGINS ?? "").split(",").map((o) => o.trim()).filter(Boolean);
app.use(cors({ origin: allowedOrigins, credentials: true }));
app.use(express.json());
app.use(morgan("dev"));
app.use(rateLimit);

app.use("/api/auth", authRoutes);
app.use("/api/users", usersRoutes);
app.use("/api/features", featuresRoutes);

app.get("/health", (_req, res) => res.json({ status: "ok" }));

app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
});

export default app;
