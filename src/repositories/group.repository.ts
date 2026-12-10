import { pool } from "../config/db.js";
import { Group } from "../models/group.model.js";


const mapRow = (r: any): Group => ({
  id: r.id,
  name: r.name,
  inviteCode: r.inviteCode,
  requireApproval: r.requireApproval,
  membersCanInvite: r.membersCanInvite,
  adminsCanCreateActivities: r.adminsCanCreateActivities,
  createdAt: r.createdAt
});

export class GroupRepository {
    async findAll() {
        const {rows} = await pool.query(
            `SELECT *
            FROM groups`
        );
        return rows.map(mapRow);
    }

    async findById(id: string) {
        const {rows} = await pool.query(
            `SELECT *
            FROM groups
            WHERE id = $1`,
            [id]
        );
        return rows[0] ? mapRow(rows[0]) : null;
    }

    async findByInviteCode(inviteCode: string) {
        const {rows} = await pool.query(
            `SELECT *
            FROM groups
            WHERE invite_code = $1`,
            [inviteCode]
        );
        return rows[0] ? mapRow(rows[0]) : null;
    }

    async create(
        name: string, 
        inviteCode: string, 
        requireApproval: boolean, 
        membersCanInvite: boolean, 
        AdminsCanCreateActivity: boolean
    ) {
        const {rows} = await pool.query(
            `INSERT INTO groups(name, invite_code, require_approval, members_can_invite, admins_can_create_activities)
            VALUES ($1, $2, $3, $4, $5)
            RETURNING *`,
            [name, inviteCode, membersCanInvite, AdminsCanCreateActivity]
        );
        return mapRow(rows[0]);
    }

    async update(
        id: string, 
        data: Partial<
            Pick<Group, 'name' | 'inviteCode' | 'requireApproval' | 'membersCanInvite' | 'adminsCanCreateActivities'>>
    ) {
        const {rows} = await pool.query(
            `UPDATE groups
            SET name = COALESCE($1, name)
                invite_code = COALESCE($2, invite_code)
                require_approval = COALESCE($3, require_approval)
                members_can_invite = COALESCE($4, members_can_invite)
                admins_can_create_activities = COALESCE($5, admins_can_create_activities)
            RETURNING *`,
            [
                data.name, 
                data.inviteCode, 
                data.requireApproval, 
                data.membersCanInvite, 
                data.adminsCanCreateActivities
            ]
        );
        return rows[0] ? mapRow(rows[0]) : null;
    }

    async remove(id: string) {
        const {rowCount} = await pool.query(
            `DELETE FROM groups
            WHERE id = $1`,
            [id]
        );
        return (rowCount ?? 0) > 0;
    }
}