import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { AppError } from "../models/app-error.js";
import type { AuthPayload, AuthResponse } from "../models/auth.model.js";
import { userRepository } from "../repositories/user.repository.js";

const SALT_ROUNDS = 10;

function signToken(payload: AuthPayload): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET is not configured");
  }
  const expiresIn = (process.env.JWT_EXPIRES_IN ?? "7d") as jwt.SignOptions["expiresIn"];
  return jwt.sign(payload, secret, { expiresIn });
}

export class AuthService {
  private userRepo = new userRepository();

  async signup(body: {
    name?: string,
    email?: string,
    password?: string,
    avatarUrl?: string | null
  }) {
    if (!body.name?.trim()) throw new AppError(400, "Name is required");
    if (!body.email?.trim()) throw new AppError(400, "Email is required");
    if (!body.password || body.password.length < 8) {
      throw new AppError(400, "Password must be at least 8 characters");
    }

    const name = body.name.trim();
    const email = body.email.trim().toLowerCase();

    const existing = await this.userRepo.findByEmailWithPassword(email);
    if (existing) {
      throw new AppError(409, "Email is already registered");
    }

    const hashedPassword = await bcrypt.hash(body.password, SALT_ROUNDS);
    const created = await this.userRepo.create(
      name,
      email,
      hashedPassword,
      body.avatarUrl?.trim() || null
    );

    const token = signToken({ userId: created.id, email: created.email });

    return {
      token,
      user: {
        id: created.id,
        name: created.name,
        email: created.email,
        avatarUrl: created.avatarUrl ?? null,
        createdAt: created.createdAt
      },
    };
  }

  async login(body: {
    email?: string,
    password?: string
  }): Promise<AuthResponse> {
    if (!body.email?.trim()) throw new AppError(400, "Email is required");
    if (!body.password) throw new AppError(400, "Password is required");

    const email = body.email.trim().toLowerCase();
    const user = await this.userRepo.findByEmailWithPassword(email);

    if (!user) {
      throw new AppError(401, "Invalid email or password");
    }

    const isMatch = await bcrypt.compare(body.password, user.password);
    if (!isMatch) {
      throw new AppError(401, "Invalid email or password");
    }

    const token = signToken({ userId: user.id, email: user.email });

    return {
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        avatarUrl: user.avatarUrl,
        createdAt: user.createdAt
      },
    };
  }

  async me(userId: string) {
    const user = await this.userRepo.findById(userId);
    if (!user) throw new AppError(404, "User not found");
    return user;
  }
}