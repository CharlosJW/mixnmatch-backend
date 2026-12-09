import { pool } from "../config/db.js";
import type { Team } from "../models/team.model.js";

const mapRow = (r: any): Team => ({
  id: r.id,
  activityId: r.activity_id ?? r.activityId,
  name: r.name,
  createdAt: r.created_at ?? r.createdAt,
});

export class TeamRepository {
  async findAll() {
    const {rows} = await pool.query(
      `SELECT * 
      FROM teams`
    );
    return rows.map(mapRow);
  }

  async findById(id: string) {
    const {rows} = await pool.query(
      `SELECT * 
      FROM teams 
      WHERE id = $1`,
      [id]
    );
    return rows[0] ? mapRow(rows[0]) : null;
  }

  async findByActivityId(activityId: string) {
    const {rows} = await pool.query(
      `SELECT * 
      FROM teams 
      WHERE activity_id = $1`,
      [activityId]
    );
    return rows.map(mapRow);
  }

  async create(activityId: string, name: string) {
    const {rows} = await pool.query(
      `INSERT INTO teams (activity_id, name)
       VALUES ($1, $2)
       RETURNING *`,
      [activityId, name]
    );
    return mapRow(rows[0]);
  }

  async update(id: string, data: Partial<Pick<Team, "name">>) {
    const { rows } = await pool.query(
      `UPDATE teams
       SET name = COALESCE($1, name)
       WHERE id = $2
       RETURNING *`,
      [data.name ?? null, id]
    );
    return rows[0] ? mapRow(rows[0]) : null;
  }

  async remove(id: string) {
    const {rowCount} = await pool.query(
      `DELETE FROM teams 
      WHERE id = $1`,
      [id]
    );
    return (rowCount ?? 0) > 0;
  }
}