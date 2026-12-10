import { AppError } from "../models/app-error.js";
import type { ActivityJoinMode, ActivityStatus } from "../models/activity.model.js";
import { ActivityRepository } from "../repositories/activity.repository.js";
import { GroupRepository } from "../repositories/group.repository.js";
import { GroupMemberRepository } from "../repositories/group_member.repository.js";

const JOIN_MODES: ActivityJoinMode[] = ["self_pick", "random", "admin_assign"];
const STATUSES: ActivityStatus[] = ["draft", "picking", "final"];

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
    name?: string;
    joinMode?: ActivityJoinMode;
    status?: ActivityStatus;
    pickDeadline?: string | Date | null;
    randomizeAfterDeadline?: boolean;
  }) {
    if (!body.groupId?.trim()) throw new AppError(400, "Group ID is required");
    if (!body.createdBy?.trim()) throw new AppError(400, "Creator user ID is required");
    if (!body.name?.trim()) throw new AppError(400, "Activity name is required");
    if (!body.joinMode || !JOIN_MODES.includes(body.joinMode)) {
      throw new AppError(
        400,
        "Invalid joinMode. Must be self_pick, random, or admin_assign"
      );
    }

    const status: ActivityStatus = body.status ?? "draft";
    if (!STATUSES.includes(status)) {
      throw new AppError(400, "Invalid status. Must be draft, picking, or final");
    }

    const group = await this.groupRepo.findById(body.groupId.trim());
    if (!group) throw new AppError(404, "Group not found");

    const membership = await this.memberRepo.findByGroupAndUser(
      body.groupId.trim(),
      body.createdBy.trim()
    );
    if (!membership || membership.status !== "active") {
      throw new AppError(403, "User is not an active member of this group");
    }

    const canCreate =
      membership.role === "owner" ||
      (membership.role === "admin" && group.adminsCanCreateActivities);

    if (!canCreate) {
      throw new AppError(
        403,
        "You do not have permission to create activities in this group"
      );
    }

    return this.repo.create(
      body.groupId.trim(),
      body.createdBy.trim(),
      body.name.trim(),
      body.joinMode,
      status,
      body.pickDeadline ?? null,
      body.randomizeAfterDeadline ?? false
    );
  }

  async update(
    id: string,
    body: {
      name?: string;
      joinMode?: ActivityJoinMode;
      status?: ActivityStatus;
      pickDeadline?: string | Date | null;
      randomizeAfterDeadline?: boolean;
    }
  ) {
    if (body.name !== undefined && !body.name.trim()) {
      throw new AppError(400, "Activity name cannot be empty");
    }
    if (body.joinMode !== undefined && !JOIN_MODES.includes(body.joinMode)) {
      throw new AppError(
        400,
        "Invalid joinMode. Must be self_pick, random, or admin_assign"
      );
    }
    if (body.status !== undefined && !STATUSES.includes(body.status)) {
      throw new AppError(400, "Invalid status. Must be draft, picking, or final");
    }

    const updated = await this.repo.update(id, {
      ...(body.name !== undefined ? { name: body.name.trim() } : {}),
      ...(body.joinMode !== undefined ? { joinMode: body.joinMode } : {}),
      ...(body.status !== undefined ? { status: body.status } : {}),
      ...(body.pickDeadline !== undefined
        ? { pickDeadline: body.pickDeadline as unknown as Date }
        : {}),
      ...(body.randomizeAfterDeadline !== undefined
        ? { randomizeAfterDeadline: body.randomizeAfterDeadline }
        : {}),
    });

    if (!updated) throw new AppError(404, "Activity not found");
    return updated;
  }

  async delete(id: string) {
    const ok = await this.repo.remove(id);
    if (!ok) throw new AppError(404, "Activity not found");
  }
}