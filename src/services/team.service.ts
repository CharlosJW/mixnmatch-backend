import { AppError } from "../models/app-error.js";
import { ActivityRepository } from "../repositories/activity.repository.js";
import { TeamRepository } from "../repositories/team.repository.js";

export class TeamService {
  private repo = new TeamRepository();
  private activityRepo = new ActivityRepository();

  async getAll(filters?: { activityId?: string }) {
    if (filters?.activityId) {
      return this.repo.findByActivityId(filters.activityId);
    }
    return this.repo.findAll();
  }

  async getById(id: string) {
    const team = await this.repo.findById(id);
    if (!team) throw new AppError(404, "Team not found");
    return team;
  }

  async create(body: { activityId?: string; name?: string }) {
    if (!body.activityId?.trim()) throw new AppError(400, "Activity ID is required");
    if (!body.name?.trim()) throw new AppError(400, "Team name is required");

    const activity = await this.activityRepo.findById(body.activityId.trim());
    if (!activity) throw new AppError(404, "Activity not found");

    return this.repo.create(body.activityId.trim(), body.name.trim());
  }

  async update(id: string, body: { name?: string }) {
    if (body.name !== undefined && !body.name.trim()) {
      throw new AppError(400, "Team name cannot be empty");
    }

    const updated = await this.repo.update(id, {
      ...(body.name !== undefined ? { name: body.name.trim() } : {}),
    });

    if (!updated) throw new AppError(404, "Team not found");
    return updated;
  }

  async delete(id: string) {
    const ok = await this.repo.remove(id);
    if (!ok) throw new AppError(404, "Team not found");
  }
}