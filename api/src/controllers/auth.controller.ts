import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import pool from "../db/postgres";
import redis from "../db/redis";
import { signAccessToken, signRefreshToken, verifyRefreshToken } from "../utils/jwt";

export async function login(req: Request, res: Response): Promise<void> {
  const { email, password } = req.body;
  const result = await pool.query("SELECT * FROM users WHERE email = $1", [email]);
  const user = result.rows[0];
  if (!user || !(await bcrypt.compare(password, user.password))) {
    res.status(401).json({ error: "Invalid credentials" });
    return;
  }
  const payload = { userId: user.id, email: user.email, role: user.role };
  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);

  await pool.query(
    "INSERT INTO sessions (user_id, token, expires_at) VALUES ($1, $2, NOW() + INTERVAL '7 days')",
    [user.id, refreshToken]
  );
  await redis.setex(`user:${user.id}:session`, 7 * 24 * 3600, refreshToken);

  res.json({ accessToken, refreshToken, user: { id: user.id, email: user.email, name: user.name, role: user.role } });
}

export async function refresh(req: Request, res: Response): Promise<void> {
  const { refreshToken } = req.body;
  if (!refreshToken) { res.status(400).json({ error: "Missing refresh token" }); return; }
  try {
    const payload = verifyRefreshToken(refreshToken);
    const cached = await redis.get(`user:${payload.userId}:session`);
    if (cached !== refreshToken) { res.status(401).json({ error: "Invalid session" }); return; }
    const accessToken = signAccessToken({ userId: payload.userId, email: payload.email, role: payload.role });
    res.json({ accessToken });
  } catch {
    res.status(401).json({ error: "Invalid refresh token" });
  }
}

export async function logout(req: Request, res: Response): Promise<void> {
  const { refreshToken } = req.body;
  if (refreshToken) {
    try {
      const payload = verifyRefreshToken(refreshToken);
      await redis.del(`user:${payload.userId}:session`);
      await pool.query("DELETE FROM sessions WHERE token = $1", [refreshToken]);
    } catch { /* ignore */ }
  }
  res.json({ message: "Logged out" });
}

export async function register(req: Request, res: Response): Promise<void> {
  const { email, password, name } = req.body;
  const hashed = await bcrypt.hash(password, 10);
  try {
    const result = await pool.query(
      "INSERT INTO users (email, password, name) VALUES ($1, $2, $3) RETURNING id, email, name, role",
      [email, hashed, name]
    );
    res.status(201).json({ user: result.rows[0] });
  } catch (err: any) {
    if (err.code === "23505") { res.status(409).json({ error: "Email already exists" }); return; }
    throw err;
  }
}
