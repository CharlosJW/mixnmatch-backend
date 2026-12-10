import { AvailabilityService } from "../services/availability.service.js";
import { Response, Request, NextFunction } from "express";

export class AvailabilityController {
  constructor(
    private service = new AvailabilityService()
  ) {}

  getAll = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const teamId = typeof req.query.teamId === "string" ? req.query.teamId : undefined;
      const userId = typeof req.query.userId === "string" ? req.query.userId : undefined;
      const weekStart = typeof req.query.weekStart === "string" ? req.query.weekStart : undefined;

      res.status(200).json(
        await this.service.getAll({
          teamId,
          userId,
          weekStart
        })
      );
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