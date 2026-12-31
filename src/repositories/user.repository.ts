import { pool } from "../config/db.js";
import { User } from "../models/user.model.js";

const mapRow = (r: any): User => ({
  id: r.id,
  name: r.name,
  email: r.email,
  password: r.password,
  avatarUrl: r.avatarUrl ?? r.avatar_url,
  createdAt: r.createdAt ?? r.created_at
});

export interface UserWithPassword {
  id: string;
  name: string;
  email: string;
  password: string;
  avatarUrl: string | null;
  createdAt: Date;
};

export class userRepository {
    async findAll(){
        const {rows} = await pool.query(
            `SELECT * 
            FROM users`
        );
        return rows.map(mapRow);
    }

    async findByEmailWithPassword(email: string) {
        const {rows} = await pool.query(
            `SELECT * 
            FROM users 
            WHERE LOWER(email) = LOWER($1)`,
            [email]
        );
        if (!rows[0]) return null;
        const r = rows[0];
        return {
            id: r.id,
            name: r.name,
            email: r.email,
            password: r.password,
            avatarUrl: r.avatar_url ?? r.avatarUrl ?? null,
            createdAt: r.created_at ?? r.createdAt,
        };
    }

    async findById(id: string){
        const {rows} = await pool.query(
            `SELECT * 
            FROM users 
            WHERE id = $1`, 
            [id]
        );
        return rows[0] ? mapRow(rows[0]) : null;
    }

    async create(name: string, email: string, password:string, avatarUrl: string | null) {
        const {rows} = await pool.query(
            `INSERT INTO users(name, email, password, avatar_url) 
            VALUES ($1, $2, $3, $4)
            RETURNING *`, 
            [name, email, password, avatarUrl ?? null]
        );
        return mapRow(rows[0]);
    }

    async update(id: string, data: Partial<Pick<User, 'name' | 'email' | 'password' | 'avatarUrl'>>) {
        const {rows} = await pool.query(
            `UPDATE users
            SET name = COALESCE($1, name),
                email = COALESCE($2, email),
                password = COALESCE($3, password),
                avatar_url = COALESCE($4, avatar_url)
            WHERE id: $5
            RETURNING *`, 
            [data.name, data.email, data.password, data.avatarUrl, id]
        );
        return rows[0] ? mapRow(rows[0]) : null;
    }

    async remove(id: string) {
        const {rowCount} = await pool.query(
            `DELETE FROM users
            WHERE id = $1`, 
            [id]
        );
        return (rowCount ?? 0) > 0;
    }


}