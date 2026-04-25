import { Request, Response } from "express";
import pool from "../db/postgres";
import { AuthRequest } from "../middleware/auth";

const GUINEA_REGIONS = ["Boké","Conakry","Faranah","Kankan","Kindia","Labé","Mamou","N'Zérékoré"];
const FEATURE_TYPES = ["road","avenue","highway","city","district"];

function toFeatureCollection(rows: any[]) {
  return {
    type: "FeatureCollection",
    features: rows.map((r) => ({
      type: "Feature",
      id: r.id,
      geometry: r.geometry,
      properties: {
        id: r.id,
        name: r.name,
        type: r.type,
        region: r.region,
        prefecture: r.prefecture,
        description: r.description,
        status: r.status,
        rejection_note: r.rejection_note,
        length_km: r.length_km,
        submitted_by: r.submitted_by,
        submitted_by_name: r.submitted_by_name,
        reviewed_by: r.reviewed_by,
        created_at: r.created_at,
        reviewed_at: r.reviewed_at,
      },
    })),
  };
}

const BASE_SELECT = `
  SELECT
    f.id, f.name, f.type, f.region, f.prefecture, f.description,
    f.status, f.rejection_note, f.submitted_by, f.reviewed_by,
    f.created_at, f.reviewed_at,
    ST_AsGeoJSON(f.geometry)::json AS geometry,
    CASE WHEN ST_GeometryType(f.geometry) != 'ST_Point'
      THEN ROUND((ST_Length(f.geometry::geography) / 1000)::numeric, 2)
    END AS length_km,
    u.name AS submitted_by_name
  FROM features f
  LEFT JOIN users u ON f.submitted_by = u.id
`;

export async function getApprovedFeatures(req: Request, res: Response): Promise<void> {
  const { region, type } = req.query;
  const conditions = ["f.status = 'approved'"];
  const params: unknown[] = [];

  if (region) { params.push(region); conditions.push(`f.region = $${params.length}`); }
  if (type)   { params.push(type);   conditions.push(`f.type = $${params.length}`); }

  const result = await pool.query(
    `${BASE_SELECT} WHERE ${conditions.join(" AND ")} ORDER BY f.created_at DESC`,
    params
  );
  res.json(toFeatureCollection(result.rows));
}

export async function getPendingFeatures(_req: Request, res: Response): Promise<void> {
  const result = await pool.query(
    `${BASE_SELECT} WHERE f.status = 'pending' ORDER BY f.created_at ASC`
  );
  res.json(toFeatureCollection(result.rows));
}

export async function getMyFeatures(req: AuthRequest, res: Response): Promise<void> {
  const result = await pool.query(
    `${BASE_SELECT} WHERE f.submitted_by = $1 ORDER BY f.created_at DESC`,
    [req.user!.userId]
  );
  res.json(toFeatureCollection(result.rows));
}

export async function getFeatureById(req: Request, res: Response): Promise<void> {
  const result = await pool.query(`${BASE_SELECT} WHERE f.id = $1`, [req.params.id]);
  if (!result.rows[0]) { res.status(404).json({ error: "Feature not found" }); return; }
  const r = result.rows[0];
  res.json({
    type: "Feature",
    id: r.id,
    geometry: r.geometry,
    properties: { ...r, geometry: undefined },
  });
}

export async function createFeature(req: AuthRequest, res: Response): Promise<void> {
  const { name, type, region, prefecture, description, geometry } = req.body;

  if (!name?.trim())  { res.status(400).json({ error: "name is required" }); return; }
  if (!FEATURE_TYPES.includes(type)) { res.status(400).json({ error: "invalid type" }); return; }
  if (!geometry)      { res.status(400).json({ error: "geometry is required" }); return; }
  if (region && !GUINEA_REGIONS.includes(region)) { res.status(400).json({ error: "invalid region" }); return; }

  const result = await pool.query(
    `INSERT INTO features (name, type, region, prefecture, description, geometry, submitted_by)
     VALUES ($1, $2, $3, $4, $5, ST_SetSRID(ST_GeomFromGeoJSON($6), 4326), $7)
     RETURNING id, name, type, region, status, created_at`,
    [name.trim(), type, region ?? null, prefecture ?? null, description ?? null,
     JSON.stringify(geometry), req.user!.userId]
  );
  res.status(201).json({ feature: result.rows[0] });
}

export async function reviewFeature(req: AuthRequest, res: Response): Promise<void> {
  const { action, rejection_note } = req.body;
  if (!["approve", "reject"].includes(action)) {
    res.status(400).json({ error: "action must be 'approve' or 'reject'" }); return;
  }
  const status = action === "approve" ? "approved" : "rejected";
  const result = await pool.query(
    `UPDATE features
     SET status = $1, rejection_note = $2, reviewed_by = $3, reviewed_at = NOW()
     WHERE id = $4 AND status = 'pending'
     RETURNING id, name, status`,
    [status, rejection_note ?? null, req.user!.userId, req.params.id]
  );
  if (!result.rows[0]) { res.status(404).json({ error: "Feature not found or already reviewed" }); return; }
  res.json({ feature: result.rows[0] });
}

export async function deleteFeature(req: Request, res: Response): Promise<void> {
  const result = await pool.query(
    "DELETE FROM features WHERE id = $1 RETURNING id", [req.params.id]
  );
  if (!result.rows[0]) { res.status(404).json({ error: "Feature not found" }); return; }
  res.json({ message: "Deleted" });
}

export async function getStats(_req: Request, res: Response): Promise<void> {
  const result = await pool.query(`
    SELECT
      COUNT(*)                                            FILTER (WHERE status = 'approved')           AS approved,
      COUNT(*)                                            FILTER (WHERE status = 'pending')            AS pending,
      COUNT(*)                                            FILTER (WHERE status = 'rejected')           AS rejected,
      COUNT(*)                                            FILTER (WHERE status = 'approved' AND type = 'road')     AS roads,
      COUNT(*)                                            FILTER (WHERE status = 'approved' AND type = 'avenue')   AS avenues,
      COUNT(*)                                            FILTER (WHERE status = 'approved' AND type = 'highway')  AS highways,
      COUNT(*)                                            FILTER (WHERE status = 'approved' AND type = 'city')     AS cities,
      COALESCE(ROUND((
        SUM(CASE WHEN status = 'approved' AND ST_GeometryType(geometry) != 'ST_Point'
          THEN ST_Length(geometry::geography) / 1000 END)
      )::numeric, 1), 0) AS total_km
    FROM features
  `);
  res.json(result.rows[0]);
}
