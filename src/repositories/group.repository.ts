import { pool } from "../config/db.js";
import { Group } from "../models/group.model.js";


const mapRow = (r: any): Group => ({
  id: r.id,
  name: r.name,
  inviteCode: r.inviteCode ?? r.invite_code,
  requireApproval: r.requireApproval ?? r.require_approval,
  membersCanInvite: r.membersCanInvite ?? r.members_can_invite,
  adminsCanCreateActivities: r.adminsCanCreateActivities ?? r.admins_can_create_activities,
  createdAt: r.createdAt ?? r.created_at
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
        creatorUserId: string,
        name: string, 
        inviteCode: string, 
        requireApproval: boolean, 
        membersCanInvite: boolean, 
        adminsCanCreateActivity: boolean
    ) {
        const client = await pool.connect();
        try {
            await client.query(`BEGIN`);
            const {rows} = await client.query(
                `INSERT INTO groups(name, invite_code, require_approval, members_can_invite, admins_can_create_activities)
                VALUES ($1, $2, $3, $4, $5)
                RETURNING *`,
                [name, inviteCode, requireApproval, membersCanInvite, adminsCanCreateActivity]
            );
            const group = mapRow(rows[0]);
            
            await client.query(
                `INSERT INTO group_members(group_id, user_id, role, status, muted)
                VALUES($1, $2, 'owner', 'active', false)`,
                [group.id, creatorUserId]
            );
    
            await client.query(`COMMIT`);
            return group;
        } catch (e) {
            await client.query('ROLLBACK');
            throw e;
        } finally {
            client.release();
        }

    }

    async update(
        id: string, 
        data: Partial<
            Pick<Group, 'name' | 'inviteCode' | 'requireApproval' | 'membersCanInvite' | 'adminsCanCreateActivities'>>
    ) {
        const {rows} = await pool.query(
            `UPDATE groups
            SET name = COALESCE($1, name),
                invite_code = COALESCE($2, invite_code),
                require_approval = COALESCE($3, require_approval),
                members_can_invite = COALESCE($4, members_can_invite),
                admins_can_create_activities = COALESCE($5, admins_can_create_activities)
            WHERE id = $6
            RETURNING *`,
            [
                data.name ?? null, 
                data.inviteCode ?? null, 
                data.requireApproval ?? null, 
                data.membersCanInvite ?? null, 
                data.adminsCanCreateActivities ?? null,
                id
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