import { pool } from "../config/db.js";
import type { TeamMember, TeamMemberPlacedBy } from "../models/team_member.model.js";

const mapRow = (r: any): TeamMember => ({
  id: r.id,
  teamId: r.teamId ?? r.team_id,
  activityId: r.activityId ?? r.activity_id,
  userId: r.userId ?? r.user_id,
  placedBy: r.placedBy ?? r.placed_by,
  lastReadAt: r.lastReadAt ?? r.last_read_at ?? null,
  joinedAt: r.joinedAt ?? r.joined_at
});

export class TeamMemberRepository {
  async findAll() {
    const {rows} = await pool.query(
      `SELECT * 
      FROM team_members`
    );
    return rows.map(mapRow);
  }

  async findById(id: string) {
    const {rows} = await pool.query(
      `SELECT * 
      FROM team_members 
      WHERE id = $1`,
      [id]
    );
    return rows[0] ? mapRow(rows[0]) : null;
  }

  async findByTeamId(teamId: string) {
    const {rows} = await pool.query(
      `SELECT * 
      FROM team_members 
      WHERE team_id = $1`,
      [teamId]
    );
    return rows.map(mapRow);
  }

  async findByActivityId(activityId: string) {
    const {rows} = await pool.query(
      `SELECT * 
      FROM team_members 
      WHERE activity_id = $1`,
      [activityId]
    );
    return rows.map(mapRow);
  }

  async findByUserId(userId: string) {
    const {rows} = await pool.query(
      `SELECT * 
      FROM team_members 
      WHERE user_id = $1`,
      [userId]
    );
    return rows.map(mapRow);
  }

  async findByActivityAndUser(activityId: string, userId: string) {
    const {rows} = await pool.query(
      `SELECT * 
      FROM team_members 
      WHERE activity_id = $1 AND user_id = $2`,
      [activityId, userId]
    );
    return rows[0] ? mapRow(rows[0]) : null;
  }

  async countByTeamId(teamId: string) {
    const {rows} = await pool.query(
      `SELECT COUNT(*)::int AS count 
      FROM team_members 
      WHERE team_id = $1`,
      [teamId]
    );
    return Number(rows[0]?.count ?? 0);
  }

  async create(
    teamId: string,
    activityId: string,
    userId: string,
    placedBy: TeamMemberPlacedBy,
    lastReadAt: Date | string | null = null
  ) {
    const {rows} = await pool.query(
      `INSERT INTO team_members(team_id, activity_id, user_id, placed_by, last_read_at)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [teamId, activityId, userId, placedBy, lastReadAt]
    );
    return mapRow(rows[0]);
  }

  async update(id: string, data: Partial<Pick<TeamMember, "teamId" | "placedBy" | "lastReadAt">>) {
    const {rows} = await pool.query(
      `UPDATE team_members
       SET team_id = COALESCE($1, team_id),
           placed_by = COALESCE($2, placed_by),
           last_read_at = COALESCE($3, last_read_at)
       WHERE id = $4
       RETURNING *`,
      [data.teamId ?? null, data.placedBy ?? null, data.lastReadAt ?? null, id]
    );
    return rows[0] ? mapRow(rows[0]) : null;
  }

  async remove(id: string) {
    const {rowCount} = await pool.query(
      `DELETE FROM team_members 
      WHERE id = $1`,
      [id]
    );
    return (rowCount ?? 0) > 0;
  }
}