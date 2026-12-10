import { pool } from "../config/db.js";
import type { Activity, ActivityJoinMode, ActivityStatus } from "../models/activity.model.js";

const mapRow = (r: any): Activity => ({
  id: r.id,
  groupId: r.group_id ?? r.groupId,
  createdBy: r.created_by ?? r.createdBy,
  name: r.name,
  joinMode: r.join_mode ?? r.joinMode,
  status: r.status,
  pickDeadline: r.pick_deadline ?? r.pickDeadline ?? null,
  randomizeAfterDeadline: Boolean(
    r.randomize_after_deadline ?? r.randomizeAfterDeadline ?? false
  ),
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
      WHERE id = $1`,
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
    name: string,
    joinMode: ActivityJoinMode,
    status: ActivityStatus = "draft",
    pickDeadline: Date | string | null = null,
    randomizeAfterDeadline: boolean = false
  ) {
    const {rows} = await pool.query(
      `INSERT INTO activities (
         group_id,
         created_by,
         name,
         join_mode,
         status,
         pick_deadline,
         randomize_after_deadline
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [
        groupId,
        createdBy,
        name,
        joinMode,
        status,
        pickDeadline,
        randomizeAfterDeadline
      ]
    );
    return mapRow(rows[0]);
  }

  async update(
    id: string,
    data: Partial<
      Pick<
        Activity,
        "name" | "joinMode" | "status" | "pickDeadline" | "randomizeAfterDeadline"
      >
    >
  ) {
    const {rows} = await pool.query(
      `UPDATE activities
       SET name = COALESCE($1, name),
           join_mode = COALESCE($2, join_mode),
           status = COALESCE($3, status),
           pick_deadline = COALESCE($4, pick_deadline),
           randomize_after_deadline = COALESCE($5, randomize_after_deadline)
       WHERE id = $6
       RETURNING *`,
      [
        data.name ?? null,
        data.joinMode ?? null,
        data.status ?? null,
        data.pickDeadline ?? null,
        data.randomizeAfterDeadline ?? null,
        id
      ]
    );
    return rows[0] ? mapRow(rows[0]) : null;
  }

  async remove(id: string) {
    const {rowCount} = await pool.query(
      `DELETE FROM activities 
      WHERE id = $1`,
      [id]
    );
    return (rowCount ?? 0) > 0;
  }
}