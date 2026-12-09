import { AppError } from "../models/app-error.js";
import { GroupMemberRole, GroupMemberStatus } from "../models/group_members.model.js";
import { GroupRepository } from "../repositories/group.repository.js";
import { GroupMemberRepository } from "../repositories/group_member.repository.js";


const ROLES: GroupMemberRole[] = ['owner', 'admin', 'member'];
const STATUS: GroupMemberStatus[] = ['pending', 'active'];

export class GroupMemberService {
    private repo = new GroupMemberRepository();
    private groupRepo = new GroupRepository();

    async getAll(filters?: {groupId?: string, userId?: string}) {
        if (filters?.groupId && filters?.userId) {
            const groupMember = await this.repo.findByGroupAndUser(filters.groupId, filters.userId);
            if (!groupMember) throw new AppError(404, "Group member not found");
            return [groupMember];
        }
        if(filters?.groupId) {
            const groupMember = await this.repo.findByGroupId(filters.groupId);
            if (groupMember.length === 0) throw new AppError(404, "Group Member not found");
            return groupMember;
        }
        if(filters?.userId) {
            const groupMember = await this.repo.findByUserId(filters.userId);
            if (groupMember.length === 0) throw new AppError(404, "Group Member not found");
            return groupMember;
        }
        return this.repo.findAll();
    }

    async getById(id: string) {
        const groupMember = await this.repo.findById(id);
        if(!groupMember) throw new AppError(404, "Group member not found");
        return groupMember;
    }

    async create(body: {
        groupId?: string, 
        userId?: string, 
        role?: GroupMemberRole, 
        status?: GroupMemberStatus, 
        muted?: boolean
    }) {
        if(!body.groupId?.trim()) throw new AppError(400, "Group ID is required");
        if(!body.userId?.trim()) throw new AppError(400, "User ID is required");
        const role: GroupMemberRole = body.role ?? 'member';
        if(!ROLES.includes(role)) throw new AppError(400, "Invalid role. Must be owner, admin, or member");

        const group = await this.groupRepo.findById(body.groupId.trim());
        if(!group) throw new AppError(404, "Group not found");

        const exist = await this.repo.findByGroupAndUser(body.groupId.trim(), body.userId.trim());
        if(exist) throw new AppError(409, "User is already a member of this group");

        const defaultStatus: GroupMemberStatus = role === 'owner' ? 'active': group.requireApproval ? 'pending' : 'active';
        const status: GroupMemberStatus = body.status ?? defaultStatus;
        if(!STATUS.includes(status)) throw new AppError(400, "Invalid status. Must be pending or active");

        return this.repo.create(
            body.groupId.trim(), 
            body.userId.trim(), 
            role, status, 
            body.muted ?? false);
    }

    async update(
        id: string, 
        body: {
            role?: GroupMemberRole, 
            status?: GroupMemberStatus, 
            muted?: boolean
        }
    ) {
        if(body.role !== undefined && !ROLES.includes(body.role)) {
            throw new AppError(400, "Invalid role. Must be owner, admin, or member");
        }
        if(body.status !== undefined && !STATUS.includes(body.status)) {
            throw new AppError(400, "Invalid status. Must be pending or active");
        }
        
        const updated = await this.repo.update(id, {
            ...(body.role !== undefined ? { role: body.role } : {}),
            ...(body.status !== undefined ? { status: body.status } : {}),
            ...(body.muted !== undefined ? { muted: body.muted } : {})
        });
        if(!updated) throw new AppError(404, "Group member not found");
        return updated;
    }

    async delete(id: string) {
        const ok = await this.repo.remove(id);
        if(!ok) throw new AppError(404, "Group member not found");
    }
}