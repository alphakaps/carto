import { Request, Response } from "express";
import pool from "../db/postgres";
import { AuthRequest } from "../middleware/auth";

export async function getUsers(_req: Request, res: Response): Promise<void> {
  const result = await pool.query(
    "SELECT id, email, name, role, created_at FROM users ORDER BY created_at DESC"
  );
  res.json({ users: result.rows });
}

export async function getUserById(req: Request, res: Response): Promise<void> {
  const { id } = req.params;
  const result = await pool.query(
    "SELECT id, email, name, role, created_at FROM users WHERE id = $1",
    [id]
  );
  if (!result.rows[0]) { res.status(404).json({ error: "User not found" }); return; }
  res.json({ user: result.rows[0] });
}

export async function updateUser(req: AuthRequest, res: Response): Promise<void> {
  const { id } = req.params;
  const { name, role } = req.body;
  const result = await pool.query(
    "UPDATE users SET name = COALESCE($1, name), role = COALESCE($2, role), updated_at = NOW() WHERE id = $3 RETURNING id, email, name, role",
    [name, role, id]
  );
  if (!result.rows[0]) { res.status(404).json({ error: "User not found" }); return; }
  res.json({ user: result.rows[0] });
}

export async function deleteUser(req: Request, res: Response): Promise<void> {
  const { id } = req.params;
  const result = await pool.query("DELETE FROM users WHERE id = $1 RETURNING id", [id]);
  if (!result.rows[0]) { res.status(404).json({ error: "User not found" }); return; }
  res.json({ message: "User deleted" });
}

export async function getMe(req: AuthRequest, res: Response): Promise<void> {
  const result = await pool.query(
    "SELECT id, email, name, role, created_at FROM users WHERE id = $1",
    [req.user!.userId]
  );
  res.json({ user: result.rows[0] });
}
