import { AppError } from "../models/app-error.js";
import { GroupService } from "../services/group.service.js";
import { Response, Request, NextFunction } from "express";


export class GroupController {
    constructor(
        private service = new GroupService()
    ){}

    getAll = async (req: Request, res: Response, next: NextFunction) => {
        try {
            res.status(200).json(await this.service.getAll());
        } catch(e) {
            next(e);
        }
    }

    getOne = async (req: Request, res: Response, next: NextFunction) => {
        try {
            res.status(200).json(await this.service.getById(req.params.id as string));
        } catch(e) {
            next(e);
        }
    }

    getByInviteCode = async (req: Request, res: Response, next: NextFunction) => {
        try {
            res.status(200).json(await this.service.getByInviteCode(req.params.inviteCode as string));
        } catch(e) {
            next(e);
        }
    }

    create = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const actorId = (req as Request & {user?: {userId?: string}}).user?.userId;
            if(!actorId) throw new AppError(401, "Unauthorized");
            res.status(201).json(await this.service.create({creatorUserId: actorId, ...req.body}));
        } catch(e) {
            next(e);
        }
    }

    update = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const actorId = req.user?.userId;
            if(!actorId) throw new AppError(401, "Unauthorized");
            res.status(200).json(await this.service.update(req.params.id as string, actorId, req.body));
        } catch(e) {
            next(e);
        }
    }

    delete = async (req: Request, res: Response, next: NextFunction) => {
        try {
            await this.service.delete(req.params.id as string);
            res.status(204).send()
        } catch(e) {
            next(e);
        }
    }
}