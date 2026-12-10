import { pool } from "../config/db.js";
import type { Team } from "../models/team.model.js";

const mapRow = (r: any): Team => ({
  id: r.id,
  activityId: r.activity_id ?? r.activityId,
  name: r.name,
  capacity: Number(r.capacity),
  position: Number(r.position ?? 0),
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

  async create(activityId: string, name: string, capacity: number, position: number = 0) {
    const {rows} = await pool.query(
      `INSERT INTO teams (activity_id, name, capacity, "position")
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [activityId, name, capacity, position]
    );
    return mapRow(rows[0]);
  }

  async update(id: string, data: Partial<Pick<Team, "name" | "capacity" | "position">>) {
    const { rows } = await pool.query(
      `UPDATE teams
       SET name = COALESCE($1, name),
           capacity = COALESCE($2, capacity),
           "position" = COALESCE($3, "position")
       WHERE id = $4
       RETURNING *`,
      [data.name ?? null, data.capacity ?? null, data.position ?? null, id]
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