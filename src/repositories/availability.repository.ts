import { pool } from "../config/db.js";
import type { Availability } from "../models/availability.model.js";

const mapRow = (r: any): Availability => ({
  id: r.id,
  teamId: r.teamId ?? r.team_id,
  userId: r.userId ?? r.user_id,
  weekStart:
    r.week_start instanceof Date 
    ? r.week_start.toISOString().slice(0, 10) : String(r.week_start ?? r.weekStart).slice(0, 10),
  freeFrom: r.freeFrom ?? r.free_from,
  freeUntil: r.freeUntil ?? r.free_until
});

export class AvailabilityRepository {
  async findAll() {
    const {rows} = await pool.query(
      `SELECT * 
      FROM availabilities`
    );
    return rows.map(mapRow);
  }

  async findById(id: string) {
    const {rows} = await pool.query(
      `SELECT * 
      FROM availabilities 
      WHERE id = $1`,
      [id]
    );
    return rows[0] ? mapRow(rows[0]) : null;
  }

  async findByTeamId(teamId: string) {
    const {rows} = await pool.query(
      `SELECT * 
      FROM availabilities 
      WHERE team_id = $1`,
      [teamId]
    );
    return rows.map(mapRow);
  }

  async findByUserId(userId: string) {
    const {rows} = await pool.query(
      `SELECT * 
      FROM availabilities 
      WHERE user_id = $1`,
      [userId]
    );
    return rows.map(mapRow);
  }

  async findByTeamAndWeek(teamId: string, weekStart: string) {
    const {rows} = await pool.query(
      `SELECT * FROM availabilities
       WHERE team_id = $1 AND week_start = $2
       ORDER BY free_from ASC`,
      [teamId, weekStart]
    );
    return rows.map(mapRow);
  }

  async create(
    teamId: string, 
    userId: string, 
    weekStart: string, 
    freeFrom: Date | string, 
    freeUntil: Date | string
) {
    const {rows} = await pool.query(
      `INSERT INTO availabilities(team_id, user_id, week_start, free_from, free_until)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [teamId, userId, weekStart, freeFrom, freeUntil]
    );
    return mapRow(rows[0]);
  }

  async update(id: string, data: Partial<Pick<Availability, "weekStart" | "freeFrom" | "freeUntil">>) {
    const {rows} = await pool.query(
      `UPDATE availabilities
       SET week_start = COALESCE($1, week_start),
           free_from = COALESCE($2, free_from),
           free_until = COALESCE($3, free_until)
       WHERE id = $4
       RETURNING *`,
      [data.weekStart ?? null, data.freeFrom ?? null, data.freeUntil ?? null, id]
    );
    return rows[0] ? mapRow(rows[0]) : null;
  }

  async remove(id: string) {
    const {rowCount} = await pool.query(
      `DELETE FROM availabilities 
      WHERE id = $1`,
      [id]
    );
    return (rowCount ?? 0) > 0;
  }
}