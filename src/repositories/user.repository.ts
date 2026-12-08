import { pool } from "../config/db.js"
import { User } from "../models/user.model.js";

const mapRow = (r: any): User => ({
  id: r.id,
  name: r.name,
  email: r.email,
  avatarUrl: r.avatar_url,
  createdAt: r.created_at,
});

export class userRepository {
    async findAll(){
        const {rows} = await pool.query(
            `SELECT * 
            FROM users`);
        return rows.map(mapRow);
    }

    async findByID(id: string){
        const {rows} = await pool.query(
            `SELECT * 
            FROM users 
            WHERE id = $1`, 
            [id]);
        return rows[0] ? mapRow(rows[0]) : null;
    }

    async create(name: string, email: string, avatarUrl: string | null) {
        const {rows} = await pool.query(
            `INSERT INTO users(name, email, avatar_url) 
            VALUES ($1, $2, $3)
            RETURNING *`, 
            [name, email, avatarUrl ?? null]);
        return mapRow(rows[0]);
    }

    async update(id: string, data: Partial<Pick<User, 'name' | 'email' | 'avatarUrl'>>) {
        const {rows} = await pool.query(
            `UPDATE users
            SET name = COALESCE($1, name),
                email = COALESCE($2, email),
                avatar_url = COALESCE($3, avatar_url)
            WHERE id: $4
            RETURNING *`, 
            [data.name ?? null, data.email ?? null, data.avatarUrl ?? null, id]);
        return rows[0] ? mapRow(rows[0]) : null;
    }

    async remove(id: string) {
        const {rowCount} = await pool.query(
            `DELETE FROM users
            WHERE id = $1`, 
            [id]);
        return (rowCount ?? 0) > 0;
    }
}