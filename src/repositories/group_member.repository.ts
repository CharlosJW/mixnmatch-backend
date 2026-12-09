import { pool } from "../config/db.js";
import { GroupMember, GroupMemberRole, GroupMemberStatus } from "../models/group_members.model.js";


const mapRow = (r: any): GroupMember => ({
    id: r.id,
    groupId: r.groupId,
    userId: r.userId,
    role: r.role,
    status: r.status,
    muted: r.muted,
    joinedAt: r.joinedAt
});

export class GroupMemberRepository {
    async findAll() {
        const {rows} = await pool.query(
            `SELECT *
            FROM group_members`
        );
        return rows.map(mapRow);
    }

    async findById(id: string) {
        const {rows} = await pool.query(
            `SELECT *
            FROM group_members
            WHERE id = $1`,
            [id]
        );
        return rows[0] ? mapRow(rows[0]) : null;
    }

    async findByGroupId(groupId: string) {
        const {rows} = await pool.query(
            `SELECT *
            FROM group_members
            WHERE group_id = $1`,
            [groupId]
        );
        return rows.map(mapRow);
    }

    async findByUserId(userId: string) {
        const {rows} = await pool.query(
            `SELECT *
            FROM group_members
            WHERE user_id = $1`,
            [userId]
        );
        return rows.map(mapRow);
    }

    async findByGroupAndUser(groupId: string, userId: string) {
        const {rows} = await pool.query(
            `SELECT *
            FROM group_members
            WHERE group_id = $1 AND user_id = $2`,
            [groupId, userId]
        );
        return rows[0] ? mapRow(rows[0]) : null;
    }

    async create(
        groupId: string, 
        userId: string, 
        role: GroupMemberRole, 
        status: GroupMemberStatus, 
        muted: boolean = false
    ) {
        const {rows} = await pool.query(
            `INSERT INTO group_members(group_id, user_id, role, status, muted)
            VALUES($1, $2, $3, $4, $5)
            RETURNING *`,
            [groupId, userId, role, status, muted]
        );
        return mapRow(rows[0]);
    }

    async update(id: string, data: Partial<Pick<GroupMember, 'role' | 'status' | 'muted'>>) {
        const {rows} = await pool.query(
            `UPDATE group_members
            SET role = COALESCE($1, role),
                status = COALESCE($2, status),
                muted = COALESCE($3, muted)
            WHERE id = $4
            RETURNING *`,
            [data.role ?? null, data.status ?? null, data.muted ?? null]
        );
        return rows[0] ? mapRow(rows[0]) : null;
    }

    async remove(id: string) {
        const {rowCount} = await pool.query(
            `DELETE FROM group_members
            WHERE id = $1`,
            [id]
        );
        return (rowCount ?? 0) > 0;
    }

}