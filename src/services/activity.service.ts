import { AppError } from '../models/app-error.js';
import type { ActivityStatus } from '../models/activity.model.js';
import { ActivityRepository } from '../repositories/activity.repository.js';
import { GroupRepository } from '../repositories/group.repository.js';
import { GroupMemberRepository } from '../repositories/group_member.repository.js';

const STATUSES: ActivityStatus[] = ['upcoming', 'ongoing', 'completed', 'cancelled'];

export class ActivityService {
  private repo = new ActivityRepository();
  private groupRepo = new GroupRepository();
  private memberRepo = new GroupMemberRepository();

  async getAll(filters?: { groupId?: string; createdBy?: string }) {
    if (filters?.groupId) {
      return this.repo.findByGroupId(filters.groupId);
    }
    if (filters?.createdBy) {
      return this.repo.findByCreator(filters.createdBy);
    }
    return this.repo.findAll();
  }

  async getById(id: string) {
    const activity = await this.repo.findById(id);
    if (!activity) throw new AppError(404, "Activity not found");
    return activity;
  }

  async create(body: {
    groupId?: string;
    createdBy?: string;
    title?: string;
    description?: string | null;
    location?: string | null;
    scheduledAt?: string | null;
    status?: ActivityStatus;
  }) {
    if (!body.groupId?.trim()) throw new AppError(400, "Group ID is required");
    if (!body.createdBy?.trim()) throw new AppError(400, "Creator user ID is required");
    if (!body.title?.trim()) throw new AppError(400, "Title is required");

    const status: ActivityStatus = body.status ?? 'upcoming';
    if (!STATUSES.includes(status)) {
      throw new AppError(400, "Invalid status. Must be upcoming, ongoing, completed, or cancelled");
    }

    const group = await this.groupRepo.findById(body.groupId.trim());
    if (!group) throw new AppError(404, "Group not found");

    const membership = await this.memberRepo.findByGroupAndUser(
      body.groupId.trim(),
      body.createdBy.trim()
    );
    if (!membership || membership.status !== 'active') {
      throw new AppError(403, "User is not an active member of this group");
    }

    const canCreate =
      membership.role === 'owner' ||
      (membership.role === 'admin' && group.adminsCanCreateActivities);

    if (!canCreate) {
      throw new AppError(403, "You do not have permission to create activities in this group");
    }

    return this.repo.create(
      body.groupId.trim(),
      body.createdBy.trim(),
      body.title.trim(),
      body.description?.trim() || null,
      body.location?.trim() || null,
      body.scheduledAt ?? null,
      status
    );
  }

  async update(
    id: string,
    body: {
      title?: string;
      description?: string | null;
      location?: string | null;
      scheduledAt?: string | null;
      status?: ActivityStatus;
    }
  ) {
    if (body.title !== undefined && !body.title.trim()) {
      throw new AppError(400, "Title cannot be empty");
    }
    if (body.status !== undefined && !STATUSES.includes(body.status)) {
      throw new AppError(400, "Invalid status. Must be upcoming, ongoing, completed, or cancelled");
    }

    const updated = await this.repo.update(id, {
      ...(body.title !== undefined ? { title: body.title.trim() } : {}),
      ...(body.description !== undefined ? { description: body.description } : {}),
      ...(body.location !== undefined ? { location: body.location } : {}),
      ...(body.scheduledAt !== undefined ? { scheduledAt: body.scheduledAt as unknown as Date } : {}),
      ...(body.status !== undefined ? { status: body.status } : {}),
    });

    if (!updated) throw new AppError(404, "Activity not found");
    return updated;
  }

  async delete(id: string) {
    const ok = await this.repo.remove(id);
    if (!ok) throw new AppError(404, "Activity not found");
  }
}