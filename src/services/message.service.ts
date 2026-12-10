import { AppError } from "../models/app-error.js";
import type { MessageType } from "../models/message.model.js";
import { MessageRepository } from "../repositories/message.repository.js";
import { TeamRepository } from "../repositories/team.repository.js";
import { TeamMemberRepository } from "../repositories/team_member.repository.js";

const MESSAGE_TYPES: MessageType[] = ["text", "shared_time"];

function parseDate(value: unknown, fieldName: string): Date {
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) {
      throw new AppError(400, `Invalid ${fieldName}`);
    }
    return value;
  }
  if (typeof value === "string" || typeof value === "number") {
    const parsed = new Date(value);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed;
    }
  }
  throw new AppError(400, `Invalid ${fieldName}`);
}

function validateTimeWindow(
  type: MessageType,
  rawStart: unknown,
  rawEnd: unknown
): { sharedStart: Date | null; sharedEnd: Date | null } {
  if (type === "text") {
    if (rawStart !== undefined && rawStart !== null) {
      throw new AppError(400, "sharedStart must be null for text messages");
    }
    if (rawEnd !== undefined && rawEnd !== null) {
      throw new AppError(400, "sharedEnd must be null for text messages");
    }
    return { sharedStart: null, sharedEnd: null };
  }

  if (rawStart === undefined || rawStart === null || rawEnd === undefined || rawEnd === null) {
    throw new AppError(
      400,
      "sharedStart and sharedEnd are required for shared_time messages"
    );
  }

  const sharedStart = parseDate(rawStart, "sharedStart");
  const sharedEnd = parseDate(rawEnd, "sharedEnd");

  if (sharedEnd.getTime() <= sharedStart.getTime()) {
    throw new AppError(400, "sharedEnd must be later than sharedStart");
  }

  return { sharedStart, sharedEnd };
}

export class MessageService {
  private repo = new MessageRepository();
  private teamRepo = new TeamRepository();
  private teamMemberRepo = new TeamMemberRepository();

  async getAll(filters?: { teamId?: string; senderId?: string }) {
    if (filters?.teamId) {
      return this.repo.findByTeamId(filters.teamId);
    }
    if (filters?.senderId) {
      return this.repo.findBySenderId(filters.senderId);
    }
    return this.repo.findAll();
  }

  async getById(id: string) {
    const message = await this.repo.findById(id);
    if (!message) throw new AppError(404, "Message not found");
    return message;
  }

  async create(body: {
    teamId?: string;
    senderId?: string;
    type?: MessageType;
    body?: string;
    sharedStart?: string | Date | null;
    sharedEnd?: string | Date | null;
  }) {
    if (!body.teamId?.trim()) throw new AppError(400, "Team ID is required");
    if (!body.senderId?.trim()) throw new AppError(400, "Sender ID is required");
    if (!body.body?.trim()) throw new AppError(400, "Message body is required");
    if (!body.type || !MESSAGE_TYPES.includes(body.type)) {
      throw new AppError(400, "Invalid type. Must be text or shared_time");
    }

    const teamId = body.teamId.trim();
    const senderId = body.senderId.trim();

    const team = await this.teamRepo.findById(teamId);
    if (!team) throw new AppError(404, "Team not found");

    const members = await this.teamMemberRepo.findByTeamId(teamId);
    const isMember = members.some((m) => m.userId === senderId);
    if (!isMember) {
      throw new AppError(403, "Sender is not a member of this team");
    }

    const {sharedStart, sharedEnd} = validateTimeWindow(
      body.type,
      body.sharedStart,
      body.sharedEnd
    );

    return this.repo.create(
      teamId,
      senderId,
      body.type,
      body.body.trim(),
      sharedStart,
      sharedEnd
    );
  }

  async update(
    id: string,
    body: {
      type?: MessageType;
      body?: string;
      sharedStart?: string | Date | null;
      sharedEnd?: string | Date | null;
    }
  ) {
    const current = await this.repo.findById(id);
    if (!current) throw new AppError(404, "Message not found");

    if (body.type !== undefined && !MESSAGE_TYPES.includes(body.type)) {
      throw new AppError(400, "Invalid type. Must be text or shared_time");
    }
    if (body.body !== undefined && !body.body.trim()) {
      throw new AppError(400, "Message body cannot be empty");
    }

    const nextType = body.type ?? current.type;
    const rawStart =
      body.sharedStart !== undefined ? body.sharedStart : current.sharedStart;
    const rawEnd =
      body.sharedEnd !== undefined ? body.sharedEnd : current.sharedEnd;

    const { sharedStart, sharedEnd } = validateTimeWindow(
      nextType,
      rawStart,
      rawEnd
    );

    const updated = await this.repo.update(id, {
      type: body.type,
      body: body.body?.trim(),
      sharedStart: sharedStart ?? undefined,
      sharedEnd: sharedEnd ?? undefined,
    });

    if (!updated) throw new AppError(404, "Message not found");
    return updated;
  }

  async delete(id: string) {
    const ok = await this.repo.remove(id);
    if (!ok) throw new AppError(404, "Message not found");
  }
}