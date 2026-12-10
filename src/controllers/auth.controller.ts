import type { NextFunction, Request, Response } from "express";
import { AppError } from "../models/app-error.js";
import { AuthService } from "../services/auth.service.js";

export class AuthController {
  constructor(
    private service = new AuthService()
  ) {}

  signup = async (req: Request, res: Response, next: NextFunction) => {
    try {
      res.status(201).json(await this.service.signup(req.body));
    } catch (e) {
      next(e);
    }
  };

  login = async (req: Request, res: Response, next: NextFunction) => {
    try {
      res.status(200).json(await this.service.login(req.body));
    } catch (e) {
      next(e);
    }
  };

  me = async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.user) throw new AppError(401, "Unauthorized");
      res.status(200).json(await this.service.me(req.user.userId));
    } catch (e) {
      next(e);
    }
  };
}