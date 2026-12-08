import type { NextFunction, Request, Response } from "express";
import { GroupMemberService } from "../services/group_member.service.js";

const service = new GroupMemberService();

export async function getAll(req: Request, res: Response, next: NextFunction) {
    try {
        const groupId = typeof req.query.groupId === "string" ? req.query.groupId : undefined;
        const userId = typeof req.query.userId === "string" ? req.query.userId : undefined;

        const members = await service.getAll({
            ...(groupId ? { groupId } : {}),
            ...(userId ? { userId } : {}),
        });
        res.json(members);
    } catch (err) {
        next(err);
    }
}

export async function getOne(req: Request, res: Response, next: NextFunction) {
    try {
        const member = await service.getById(req.params.id as string);
        res.json(member);
    } catch (err) {
        next(err);
    }
}

export async function create(req: Request, res: Response, next: NextFunction) {
    try {
        const member = await service.create(req.body);
        res.status(201).json(member);
    } catch (err) {
        next(err);
    }
}

export async function update(req: Request, res: Response, next: NextFunction) {
    try {
        const member = await service.update(req.params.id as string, req.body);
        res.json(member);
    } catch (err) {
        next(err);
    }
}

export async function remove(req: Request, res: Response, next: NextFunction) {
    try {
        await service.delete(req.params.id as string);
        res.status(204).send();
    } catch (err) {
        next(err);
    }
}