import { TeamService } from "../services/team.service.js";
import { Response, Request, NextFunction } from "express";

export class TeamController {
    constructor(
      private service = new TeamService()
    ) {}

    getAll = async (req: Request, res: Response, next: NextFunction) => {
      try {
        const activityId = typeof req.query.activityId === "string" ? req.query.activityId : undefined;

        res.status(200).json(await this.service.getAll({activityId}));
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
        res.status(201).json(await this.service.create(req.body));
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