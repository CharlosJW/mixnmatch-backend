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

  async create(body: {
    activityId?: string;
    name?: string;
    capacity?: number;
    position?: number;
  }) {
    if (!body.activityId?.trim()) throw new AppError(400, "Activity ID is required");
    if (!body.name?.trim()) throw new AppError(400, "Team name is required");

    const capacity = Number(body.capacity);
    if (!Number.isInteger(capacity) || capacity <= 0) {
      throw new AppError(400, "Capacity must be a positive integer");
    }

    const position = body.position !== undefined ? Number(body.position) : 0;
    if (!Number.isInteger(position) || position < 0) {
      throw new AppError(400, "Position must be a non-negative integer");
    }

    const activity = await this.activityRepo.findById(body.activityId.trim());
    if (!activity) throw new AppError(404, "Activity not found");

    return this.repo.create(
      body.activityId.trim(),
      body.name.trim(),
      capacity,
      position
    );
  }

  async update(
    id: string,
    body: {
      name?: string;
      capacity?: number;
      position?: number;
    }
  ) {
    if (body.name !== undefined && !body.name.trim()) {
      throw new AppError(400, "Team name cannot be empty");
    }

    let capacity: number | undefined;
    if (body.capacity !== undefined) {
      capacity = Number(body.capacity);
      if (!Number.isInteger(capacity) || capacity <= 0) {
        throw new AppError(400, "Capacity must be a positive integer");
      }
    }

    let position: number | undefined;
    if (body.position !== undefined) {
      position = Number(body.position);
      if (!Number.isInteger(position) || position < 0) {
        throw new AppError(400, "Position must be a non-negative integer");
      }
    }

    const updated = await this.repo.update(id, {
      ...(body.name !== undefined ? { name: body.name.trim() } : {}),
      ...(capacity !== undefined ? { capacity } : {}),
      ...(position !== undefined ? { position } : {}),
    });

    if (!updated) throw new AppError(404, "Team not found");
    return updated;
  }

  async delete(id: string) {
    const ok = await this.repo.remove(id);
    if (!ok) throw new AppError(404, "Team not found");
  }
}