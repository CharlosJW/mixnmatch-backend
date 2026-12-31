import { GroupMemberService } from "../services/group_member.service.js";
import type { NextFunction, Request, Response } from "express";
import { AppError } from "../models/app-error.js";

export class GroupMemberController {
    constructor(
        private service = new GroupMemberService()
    ) {}

    getAll = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const groupId = typeof req.query.groupId === "string" ? req.query.groupId : undefined;
            const userId = typeof req.query.userId === "string" ? req.query.userId : undefined;

            res.status(200).json(await this.service.getAll({groupId, userId}));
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

            const { userId: _ignored, ...rest } = req.body ?? {};
            res.status(201).json(await this.service.create({...rest, userId: actorId}));
        } catch (e) {
            next(e);
        }
    };

    update = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const actorId = req.user?.userId;
            if (!actorId) throw new AppError(401, "Unauthorized");
            res.status(200).json(await this.service.update(req.params.id as string, actorId, req.body));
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