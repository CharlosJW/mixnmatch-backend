import { TeamMemberService } from "../services/team_member.service.js";
import { Response, Request, NextFunction } from "express";
import { AppError } from "../models/app-error.js";

export class TeamMemberController {
  constructor(
    private service = new TeamMemberService()
  ) {}

  getAll = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const teamId = typeof req.query.teamId === "string" ? req.query.teamId : undefined;
      const activityId = typeof req.query.activityId === "string" ? req.query.activityId : undefined;
      const userId = typeof req.query.userId === "string" ? req.query.userId : undefined;

      res.status(200).json(await this.service.getAll({teamId, activityId, userId}));
    } catch (e) {
      next(e);
    }
  };

  getOne = async (req: Request, res: Response, next: NextFunction) => {
    try {
      res.status(200).json(await this.service.getById(req.params.id as string));
    } catch (e) {
      next(e);
    }
  };

  create = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const actorId = req.user?.userId;
      if (!actorId) throw new AppError(401, "Unauthorized");

      const {userId: _ignored, ...rest} = req.body ?? {};
      res.status(201).json(await this.service.create({...rest, userId: actorId}));
    } catch (e) {
      next(e);
    }
  };

  update = async (req: Request, res: Response, next: NextFunction) => {
    try {
      res.status(200).json(await this.service.update(req.params.id as string, req.body));
    } catch (e) {
      next(e);
    }
  };

  delete = async (req: Request, res: Response, next: NextFunction) => {
    try {
      await this.service.delete(req.params.id as string);
      res.status(204).send();
    } catch (e) {
      next(e);
    }
  };
}