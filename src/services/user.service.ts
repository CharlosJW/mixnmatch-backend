import { AppError } from '../models/app-error.js';
import { userRepository } from '../repositories/user.repository.js';

export class UserService {
    constructor(
        private repo = new userRepository()
    ){}

    async getAll() {
        return this.repo.findAll();
    }

    async getById(id: string) {
        const user = await this.repo.findById(id);
        if(!user) throw new AppError(404, "User not found");
        return user;
    }

    async create(body: {name?: string, email?: string, password: string, avatarUrl?:string | null}) {
        if(!body.name?.trim() || !body.email?.trim()) {
            throw new AppError(400, "Name and email are required");
        }
        return this.repo.create(body.name.trim(), body.email.trim().toLowerCase(), body.password.trim(), body.avatarUrl?? null);
    }

    async update(id:string, body: {name?: string, email?: string, avatarUrl?: string | null}) {
        const updated = await this.repo.update(id, {
            name: body.name?.trim(),
            email: body.email?.trim(),
            avatarUrl: body.avatarUrl ?? null
        });
        if(!updated) throw new AppError(404, "User fot found");
        return updated;
    }

    async remove(id: string){
        const ok = await this.repo.remove(id);
        if (!ok) throw new AppError(404, "User not found");
    }
}