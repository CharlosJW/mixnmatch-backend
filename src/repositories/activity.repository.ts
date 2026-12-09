import { pool } from '../config/db.js';
import type { Activity, ActivityStatus } from '../models/activity.model.js';

const mapRow = (r: any): Activity => ({
  id: r.id,
  groupId: r.group_id ?? r.groupId,
  createdBy: r.created_by ?? r.createdBy,
  title: r.title,
  description: r.description ?? null,
  location: r.location ?? null,
  scheduledAt: r.scheduled_at ?? r.scheduledAt ?? null,
  status: r.status,
  createdAt: r.created_at ?? r.createdAt,
});

export class ActivityRepository {
  async findAll() {
    const {rows} = await pool.query(
      `SELECT * 
      FROM activities`
    );
    return rows.map(mapRow);
  }

  async findById(id: string) {
    const {rows} = await pool.query(
      `SELECT * 
      FROM activities 
      WHERE id = $1'`,
      [id]
    );
    return rows[0] ? mapRow(rows[0]) : null;
  }

  async findByGroupId(groupId: string) {
    const {rows} = await pool.query(
      `SELECT * 
      FROM activities 
      WHERE group_id = $1`,
      [groupId]
    );
    return rows.map(mapRow);
  }

  async findByCreator(createdBy: string) {
    const {rows} = await pool.query(
      `SELECT * 
      FROM activities 
      WHERE created_by = $1`,
      [createdBy]
    );
    return rows.map(mapRow);
  }

  async create(
    groupId: string,
    createdBy: string,
    title: string,
    description: string | null = null,
    location: string | null = null,
    scheduledAt: Date | string | null = null,
    status: ActivityStatus = 'upcoming'
) {
    const {rows} = await pool.query(
      `INSERT INTO activities(group_id, created_by, title, description, location, scheduled_at, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [groupId, createdBy, title, description, location, scheduledAt, status]
    );
    return mapRow(rows[0]);
  }

  async update(
    id: string,
    data: Partial<Pick<Activity, 'title' | 'description' | 'location' | 'scheduledAt' | 'status'>>
) {
    const {rows} = await pool.query(
      `UPDATE activities
       SET title = COALESCE($1, title),
           description = COALESCE($2, description),
           location = COALESCE($3, location),
           scheduled_at = COALESCE($4, scheduled_at),
           status = COALESCE($5, status)
       WHERE id = $6
       RETURNING *`,
      [
        data.title ?? null,
        data.description ?? null,
        data.location ?? null,
        data.scheduledAt ?? null,
        data.status ?? null,
        id
      ]
    );
    return rows[0] ? mapRow(rows[0]) : null;
  }

  async remove(id: string): Promise<boolean> {
    const {rowCount} = await pool.query(
      `DELETE FROM activities 
      WHERE id = $1`,
      [id]
    );
    return (rowCount ?? 0) > 0;
  }
}