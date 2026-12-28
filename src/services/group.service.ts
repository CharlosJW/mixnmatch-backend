import crypto from 'node:crypto';
import { GroupRepository } from '../repositories/group.repository.js';
import { AppError } from '../models/app-error.js';

function generateInviteCode(length = 10) {
    const bytes = Math.ceil(length / 2);
    return crypto.randomBytes(bytes).toString("hex").slice(0, length).toUpperCase();
}

export class GroupService {
    private repo = new GroupRepository();

    async getAll() {
        return this.repo.findAll();
    }

    async getById(id: string) {
        const group = await this.repo.findById(id);
        if (!group) throw new AppError(404, "Group not found");
        return group;
    }

    async getByInviteCode(inviteCode: string) {
        const group = await this.repo.findByInviteCode(inviteCode);
        if (!group) throw new AppError(404, "Group not found");
        return group;
    }

    async create(body: {
        creatorUserId?: string,
        name?: string, 
        inviteCode?: string, 
        requireApproval?: boolean, 
        membersCanInvite?: boolean, 
        adminsCanCreateActivities?: boolean
    }) {
        if(!body.creatorUserId) {
            throw new AppError(401, "Unauthorized");
        }
        if(!body.name?.trim()) {
            throw new AppError(400, "Group name is required");
        }
        const inviteCode = body.inviteCode?.trim().toUpperCase() || generateInviteCode();
        return this.repo.create(
            body.creatorUserId, 
            body.name.trim(), 
            inviteCode, 
            body.requireApproval ?? false, 
            body.membersCanInvite ?? true, 
            body.adminsCanCreateActivities ?? true
        );
    }

    async update(
        id: string, 
        body: {
            name?: string, 
            inviteCode?: string, 
            requireApproval?: boolean, 
            membersCanInvite?: boolean, 
            adminsCanCreateActivities?: boolean
        }
    ) {
        const name = body.name?.trim();
        if(body.name !== undefined && !name) {
            throw new AppError(400, "Group name cannot be empty");
        }
        const code = body.inviteCode?.trim().toUpperCase();
        if(body.inviteCode !== undefined && !code) {
            throw new AppError(400, "Invite code cannot be empty");
        }

        const updated = await this.repo.update(id, {
            name: body.name?.trim(),
            inviteCode: body.inviteCode?.trim().toUpperCase(),
            requireApproval: body.requireApproval,
            membersCanInvite: body.membersCanInvite,
            adminsCanCreateActivities: body.adminsCanCreateActivities
        });
        if(!updated) throw new AppError(404, "Group not found");
        return updated;
    }

    async delete(id: string) {
        const ok = await this.repo.remove(id)
        if(!ok) throw new AppError(404, "Group not found");
    }
}