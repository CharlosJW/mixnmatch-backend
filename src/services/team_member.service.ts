import { AppError } from "../models/app-error.js";
import type { TeamMemberPlacedBy } from "../models/team_member.model.js";
import { ActivityRepository } from "../repositories/activity.repository.js";
import { GroupMemberRepository } from "../repositories/group_member.repository.js";
import { TeamRepository } from "../repositories/team.repository.js";
import { TeamMemberRepository } from "../repositories/team_member.repository.js";

const PLACED_BY_VALUES: TeamMemberPlacedBy[] = ["self", "random", "admin"];

export class TeamMemberService {
  private repo = new TeamMemberRepository();
  private teamRepo = new TeamRepository();
  private activityRepo = new ActivityRepository();
  private groupMemberRepo = new GroupMemberRepository();

  async getAll(filters?: {teamId?: string, activityId?: string, userId?: string}) {
    if (filters?.activityId && filters?.userId) {
      const member = await this.repo.findByActivityAndUser(
        filters.activityId,
        filters.userId
      );
      if (!member) throw new AppError(404, "Team member not found");
      return [member];
    }
    if (filters?.teamId) {
      return this.repo.findByTeamId(filters.teamId);
    }
    if (filters?.activityId) {
      return this.repo.findByActivityId(filters.activityId);
    }
    if (filters?.userId) {
      return this.repo.findByUserId(filters.userId);
    }
    return this.repo.findAll();
  }

  async getById(id: string) {
    const member = await this.repo.findById(id);
    if (!member) throw new AppError(404, "Team member not found");
    return member;
  }

  async create(
    actorId: string, 
    body: {
      teamId?: string,
      activityId?: string,
      userId?: string,
      placedBy?: TeamMemberPlacedBy,
      lastReadAt?: string | Date | null
    }
  ) {
    if (!body.teamId?.trim()) throw new AppError(400, "Team ID is required");
    if (!body.userId?.trim()) throw new AppError(400, "User ID is required");
    if (!body.placedBy || !PLACED_BY_VALUES.includes(body.placedBy)) {
      throw new AppError(400, "Invalid placedBy. Must be self, random, or admin");
    }

    const teamId = body.teamId.trim();
    const userId = body.userId.trim();

    const team = await this.teamRepo.findById(teamId);
    if (!team) throw new AppError(404, "Team not found");

    const activityId = body.activityId?.trim() || team.activityId;
    if (activityId !== team.activityId) {
      throw new AppError(400, "Team does not belong to the specified activity");
    }

    const activity = await this.activityRepo.findById(activityId);
    if (!activity) throw new AppError(404, "Activity not found");

    if(body.placedBy !== "self") {
      const actorMembership = await this.groupMemberRepo.findByGroupAndUser(activity.groupId, actorId);
      const isManager = actorMembership?.status === "active" && 
        (actorMembership.role === "owner" || actorMembership.role === "admin");

      if(!isManager) throw new AppError(403, "Only the owner or admins can place other members");
    }

    const groupMembership = await this.groupMemberRepo.findByGroupAndUser(activity.groupId,userId);
    if (!groupMembership || groupMembership.status !== "active") {
      throw new AppError(403, "User must be an active member of the parent group");
    }

    const existingInActivity = await this.repo.findByActivityAndUser(
      activityId,
      userId
    );
    if (existingInActivity) {
      throw new AppError(409, "User is already assigned to a team in this activity");
    }

    const currentCount = await this.repo.countByTeamId(teamId);
    if (currentCount >= team.capacity) {
      throw new AppError(409, "Team has reached maximum capacity");
    }

    return this.repo.create(
      teamId,
      activityId,
      userId,
      body.placedBy,
      body.lastReadAt ?? null
    );
  }

  async update(
    id: string,
    body: {
      teamId?: string,
      placedBy?: TeamMemberPlacedBy,
      lastReadAt?: string | Date | null
    }
  ) {
    const current = await this.repo.findById(id);
    if (!current) throw new AppError(404, "Team member not found");

    if (body.placedBy !== undefined && !PLACED_BY_VALUES.includes(body.placedBy)) {
      throw new AppError(400, "Invalid placedBy. Must be self, random, or admin");
    }

    let nextTeamId: string | undefined;
    if (body.teamId !== undefined) {
      if (!body.teamId.trim()) {
        throw new AppError(400, "Team ID cannot be empty");
      }
      nextTeamId = body.teamId.trim();

      const targetTeam = await this.teamRepo.findById(nextTeamId);
      if (!targetTeam) throw new AppError(404, "Target team not found");
      if (targetTeam.activityId !== current.activityId) {
        throw new AppError(400, "Target team must belong to the same activity");
      }

      if (nextTeamId !== current.teamId) {
        const currentCount = await this.repo.countByTeamId(nextTeamId);
        if (currentCount >= targetTeam.capacity) {
          throw new AppError(409, "Target team has reached maximum capacity");
        }
      }
    }

    const updated = await this.repo.update(id, {
        teamId: nextTeamId,
        placedBy: body.placedBy,
        lastReadAt: body.lastReadAt as unknown as Date | undefined
    });

    if (!updated) throw new AppError(404, "Team member not found");
    return updated;
  }

  async delete(id: string) {
    const ok = await this.repo.remove(id);
    if (!ok) throw new AppError(404, "Team member not found");
  }
}