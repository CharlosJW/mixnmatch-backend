# Backend Express API

Express + TypeScript + PostgreSQL backend structured around a layered architecture (`models` → `repositories` → `services` → `controllers` → `routes`).

## Setup & Run

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**
   Create a `.env` file in the project root:
   ```env
   PORT=3000
   DATABASE_URL=postgresql://postgres:your_password@localhost:5432/your_database_name
   ```

3. **Run the database schema**
   Make sure the `users`, `groups`, `group_members`, `activities`, and `teams` tables (and remaining ERD tables) are created in your PostgreSQL database.

4. **Start the development server**
   ```bash
   npm run dev
   ```

## Current API Endpoints

| Method | Endpoint | Description | Request Body | Success Response |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/hc` | Check if the server is running | None | `200 OK` (`{"status":"ok"}`) |
| `GET` | `/api/users` | Get all users | None | `200 OK` (Array of users) |
| `GET` | `/api/users/:id` | Get a single user by UUID | None | `200 OK` (User object) |
| `POST` | `/api/users` | Create a new user | `{"name": "...", "email": "...", "password": "...", "avatarUrl"?: "..."}` | `201 Created` (Created user) |
| `PATCH` | `/api/users/:id` | Update user fields by UUID | `{"name"?: "...", "email"?: "...", "avatarUrl"?: "..."}` | `200 OK` (Updated user) |
| `DELETE` | `/api/users/:id` | Delete a user by UUID | None | `204 No Content` |
| `GET` | `/api/groups` | Get all groups | None | `200 OK` (Array of groups) |
| `GET` | `/api/groups/:id` | Get a single group by UUID | None | `200 OK` (Group object) |
| `POST` | `/api/groups` | Create a new group | `{"name": "...", "inviteCode"?: "...", "requireApproval"?: false, "membersCanInvite"?: true, "adminsCanCreateActivities"?: false}` | `201 Created` (Created group) |
| `PATCH` | `/api/groups/:id` | Update group settings by UUID | `{"name"?: "...", "inviteCode"?: "...", "requireApproval"?: boolean, "membersCanInvite"?: boolean, "adminsCanCreateActivities"?: boolean}` | `200 OK` (Updated group) |
| `DELETE` | `/api/groups/:id` | Delete a group by UUID | None | `204 No Content` |
| `GET` | `/api/group-members` | Get group members (optional `?groupId=` or `?userId=`) | None | `200 OK` (Array of group members) |
| `GET` | `/api/group-members/:id` | Get a single group member by UUID | None | `200 OK` (Group member object) |
| `POST` | `/api/group-members` | Add a member to a group | `{"groupId": "...", "userId": "...", "role"?: "member", "status"?: "active", "muted"?: false}` | `201 Created` (Created group member) |
| `PATCH` | `/api/group-members/:id` | Update membership role, status, or mute state | `{"role"?: "owner" \| "admin" \| "member", "status"?: "pending" \| "active", "muted"?: boolean}` | `200 OK` (Updated group member) |
| `DELETE` | `/api/group-members/:id` | Remove a member from a group | None | `204 No Content` |
| `GET` | `/api/activities` | Get activities (optional `?groupId=` or `?createdBy=`) | None | `200 OK` (Array of activities) |
| `GET` | `/api/activities/:id` | Get a single activity by UUID | None | `200 OK` (Activity object) |
| `POST` | `/api/activities` | Create a new activity in a group | `{"groupId": "...", "createdBy": "...", "title": "...", "description"?: "...", "location"?: "...", "scheduledAt"?: "...", "status"?: "upcoming"}` | `201 Created` (Created activity) |
| `PATCH` | `/api/activities/:id` | Update activity details or status by UUID | `{"title"?: "...", "description"?: "...", "location"?: "...", "scheduledAt"?: "...", "status"?: "upcoming" \| "ongoing" \| "completed" \| "cancelled"}` | `200 OK` (Updated activity) |
| `DELETE` | `/api/activities/:id` | Delete an activity by UUID | None | `204 No Content` |
| `GET` | `/api/teams` | Get teams (optional `?activityId=`) | None | `200 OK` (Array of teams) |
| `GET` | `/api/teams/:id` | Get a single team by UUID | None | `200 OK` (Team object) |
| `POST` | `/api/teams` | Create a new team for an activity | `{"activityId": "...", "name": "..."}` | `201 Created` (Created team) |
| `PATCH` | `/api/teams/:id` | Update team name by UUID | `{"name"?: "..."}` | `200 OK` (Updated team) |
| `DELETE` | `/api/teams/:id` | Delete a team by UUID | None | `204 No Content` |

## Planned

- Team Members
- Messages & Availabilities