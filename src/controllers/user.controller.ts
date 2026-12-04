import { Request, Response, NextFunction } from "express";
import { UserService } from "../services/user.service.js";

export class userController {
    constructor(
        private service = new UserService()
    ) {}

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

    create = async (req: Request, res: Response, next: NextFunction) => {
        try {
            res.status(201).json(await this.service.create(req.body));
        } catch(e) {
            next(e);
        }
    }

    update = async (req: Request, res: Response, next: NextFunction) => {
        try {
            res.status(200).json(await this.service.update(req.params.id as string, req.body));
        } catch(e) {
            next(e);
        }
    }

    delete = async (req: Request, res: Response, next: NextFunction) => {
        try {
            await this.service.remove(req.params.id as string);
            res.status(204).send()
        } catch(e) {
            next(e);
        }
    }

}