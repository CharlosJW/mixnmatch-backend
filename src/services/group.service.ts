import crypto from 'node:crypto';
import { GroupRepository } from '../repositories/group.repository.js';
import { AppError } from '../models/app-error.js';

function generateInviteCode(length = 10) {
    return crypto.randomBytes(length).toString().slice(0, length).toUpperCase();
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
        name?: string, 
        inviteCode?: string, 
        requireApproval?: boolean, 
        membersCanInvite?: boolean, 
        adminsCanCreateActivities?: boolean
    }) {
        if(!body.name?.trim()) {
            throw new AppError(400, "Group name is required");
        }
        const inviteCode = body.inviteCode?.trim().toUpperCase() || generateInviteCode();
        return this.repo.create(
            body.name.trim(), 
            inviteCode, 
            body.requireApproval ?? false, 
            body.membersCanInvite ?? true, 
            body.adminsCanCreateActivities ?? true
        );
    }

    async update(id: string, body: {name?: string, inviteCode?: string, requireApproval?: boolean, membersCanInvite?: boolean, adminsCanCreateActivities?: boolean}) {
        const updated = this.repo.update(id, {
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
        const ok = this.repo.remove(id)
        if(!ok) throw new AppError(404, "Group not found");
    }
}