export interface AuthPayload {
  userId: string;
  email: string;
}

export interface AuthResponse {
  token: string;
  user: {
    id: string;
    name: string;
    email: string;
    avatarUrl: string | null;
    createdAt: Date;
  };
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthPayload;
    }
  }
}