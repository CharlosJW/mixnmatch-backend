import { pool } from "../config/db.js";
import type { Message, MessageType } from "../models/message.model.js";

const mapRow = (r: any): Message => ({
  id: r.id,
  teamId: r.teamId ?? r.team_id,
  senderId: r.senderId ?? r.sender_id,
  type: r.type,
  body: r.body,
  sharedStart: r.sharedStart ?? r.shared_start ?? null,
  sharedEnd: r.sharedEnd ?? r.shared_end ?? null,
  sentAt: r.sentAt ?? r.sent_at
});

export class MessageRepository {
  async findAll() {
    const {rows} = await pool.query(
      `SELECT * 
      FROM messages`
    );
    return rows.map(mapRow);
  }

  async findById(id: string) {
    const {rows} = await pool.query(
      `SELECT * 
      FROM messages 
      WHERE id = $1`,
      [id]
    );
    return rows[0] ? mapRow(rows[0]) : null;
  }

  async findByTeamId(teamId: string) {
    const {rows} = await pool.query(
      `SELECT * 
      FROM messages 
      WHERE team_id = $1`,
      [teamId]
    );
    return rows.map(mapRow);
  }

  async findBySenderId(senderId: string) {
    const {rows} = await pool.query(
      `SELECT * 
      FROM messages 
      WHERE sender_id = $1`,
      [senderId]
    );
    return rows.map(mapRow);
  }

  async create(
    teamId: string,
    senderId: string,
    type: MessageType,
    body: string,
    sharedStart: Date | string | null = null,
    sharedEnd: Date | string | null = null
  ) {
    const {rows} = await pool.query(
      `INSERT INTO messages(team_id, sender_id, type, body, shared_start, shared_end)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [teamId, senderId, type, body, sharedStart, sharedEnd]
    );
    return mapRow(rows[0]);
  }

  async update(id: string, data: Partial<Pick<Message, "type" | "body" | "sharedStart" | "sharedEnd">>) {
    const {rows} = await pool.query(
      `UPDATE messages
       SET type = COALESCE($1, type),
           body = COALESCE($2, body),
           shared_start = COALESCE($3, shared_start),
           shared_end = COALESCE($4, shared_end)
       WHERE id = $5
       RETURNING *`,
      [
        data.type ?? null,
        data.body ?? null,
        data.sharedStart ?? null,
        data.sharedEnd ?? null,
        id
      ]
    );
    return rows[0] ? mapRow(rows[0]) : null;
  }

  async remove(id: string) {
    const {rowCount} = await pool.query(
      `DELETE FROM messages 
      WHERE id = $1`,
      [id]
    );
    return (rowCount ?? 0) > 0;
  }
}