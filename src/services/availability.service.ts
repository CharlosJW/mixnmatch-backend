import { AppError } from "../models/app-error.js";
import { AvailabilityRepository } from "../repositories/availability.repository.js";
import { TeamRepository } from "../repositories/team.repository.js";
import { TeamMemberRepository } from "../repositories/team_member.repository.js";

const DATE_ONLY_REGEX = /^\d{2}-\d{2}-\d{4}$/;

function parseWeekStart(value: unknown): string {
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (DATE_ONLY_REGEX.test(trimmed)) {
      const parsed = new Date(`${trimmed}T00:00:00Z`);
      if (!Number.isNaN(parsed.getTime())) {
        return trimmed;
      }
    }
  }
  throw new AppError(400, "weekStart must be a valid DD-MM-YYYY date");
}

function parseTimestamp(value: unknown, fieldName: string): Date {
  if (value instanceof Date) {
    if (!Number.isNaN(value.getTime())) {
      return value;
    }
  }
  if (typeof value === "string" || typeof value === "number") {
    const parsed = new Date(value);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed;
    }
  }
  throw new AppError(400, `Invalid ${fieldName}`);
}

export class AvailabilityService {
  private repo = new AvailabilityRepository();
  private teamRepo = new TeamRepository();
  private teamMemberRepo = new TeamMemberRepository();

  async getAll(filters?: {teamId?: string, userId?: string, weekStart?: string;}) {
    if (filters?.teamId && filters?.weekStart) {
      const weekStart = parseWeekStart(filters.weekStart);
      return this.repo.findByTeamAndWeek(filters.teamId, weekStart);
    }
    if (filters?.teamId) {
      return this.repo.findByTeamId(filters.teamId);
    }
    if (filters?.userId) {
      return this.repo.findByUserId(filters.userId);
    }
    return this.repo.findAll();
  }

  async getById(id: string) {
    const availability = await this.repo.findById(id);
    if (!availability) throw new AppError(404, "Availability not found");
    return availability;
  }

  async create(body: {
    teamId?: string,
    userId?: string,
    weekStart?: string,
    freeFrom?: string | Date,
    freeUntil?: string | Date
  }) {
    if (!body.teamId?.trim()) throw new AppError(400, "Team ID is required");
    if (!body.userId?.trim()) throw new AppError(400, "User ID is required");

    const teamId = body.teamId.trim();
    const userId = body.userId.trim();
    const weekStart = parseWeekStart(body.weekStart);
    const freeFrom = parseTimestamp(body.freeFrom, "freeFrom");
    const freeUntil = parseTimestamp(body.freeUntil, "freeUntil");

    if (freeUntil.getTime() <= freeFrom.getTime()) {
      throw new AppError(400, "freeUntil must be later than freeFrom");
    }

    const team = await this.teamRepo.findById(teamId);
    if (!team) throw new AppError(404, "Team not found");

    const members = await this.teamMemberRepo.findByTeamId(teamId);
    const isMember = members.some((m) => m.userId === userId);
    if (!isMember) {
      throw new AppError(403, "User is not a member of this team");
    }

    return this.repo.create(teamId, userId, weekStart, freeFrom, freeUntil);
  }

  async update(
    id: string,
    body: {
      weekStart?: string,
      freeFrom?: string | Date,
      freeUntil?: string | Date
    }
  ) {
    const current = await this.repo.findById(id);
    if (!current) throw new AppError(404, "Availability not found");

    const weekStart =
      body.weekStart !== undefined ? parseWeekStart(body.weekStart) : undefined;
    const freeFrom =
      body.freeFrom !== undefined
        ? parseTimestamp(body.freeFrom, "freeFrom")
        : undefined;
    const freeUntil =
      body.freeUntil !== undefined
        ? parseTimestamp(body.freeUntil, "freeUntil")
        : undefined;

    const effectiveFrom = (freeFrom ?? current.freeFrom).getTime();
    const effectiveUntil = (freeUntil ?? current.freeUntil).getTime();

    if (effectiveUntil <= effectiveFrom) {
      throw new AppError(400, "freeUntil must be later than freeFrom");
    }

    const updated = await this.repo.update(id, {
      weekStart,
      freeFrom,
      freeUntil
    });

    if (!updated) throw new AppError(404, "Availability not found");
    return updated;
  }

  async delete(id: string) {
    const ok = await this.repo.remove(id);
    if (!ok) throw new AppError(404, "Availability not found");
  }
}