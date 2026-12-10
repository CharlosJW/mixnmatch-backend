# Backend Express API

Express + TypeScript + PostgreSQL backend structured around a layered architecture (`models` → `repositories` → `services` → `controllers` → `routes`) with JWT authentication.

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
   JWT_SECRET=replace_with_a_long_random_secret
   JWT_EXPIRES_IN=7d
   ```

3. **Run the database schema**
   Make sure the `users`, `groups`, `group_members`, `activities`, `teams`, `team_members`, `messages`, and `availabilities` tables are created in your PostgreSQL database.

4. **Start the development server**
   ```bash
   npm run dev
   ```

### Tips
To get a randomized 32-characters for the JWT_SECRET. Run this command in terminal:

- (macOS/Linux/Git Bash/WSL)
   ```bash
   openssl rand -hex 32
   ```


## Current API Endpoints

### Health Check

| Method | Endpoint | Description | Request Body | Success Response |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/hc` | Check if the server is running | None | `200 OK` (`{"status":"ok"}`) |

### Auth

| Method | Endpoint | Description | Request Body | Success Response |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/auth/signup` | Register a new user and issue a JWT | `{"name": "...", "email": "...", "password": "...", "avatarUrl"?: "..."}` | `201 Created` (`{"token": "...", "user": {...}}`) |
| `POST` | `/auth/login` | Log in with email and password | `{"email": "...", "password": "..."}` | `200 OK` (`{"token": "...", "user": {...}}`) |
| `GET` | `/auth/me` | Get currently authenticated user (`Bearer` token) | None | `200 OK` (User object) |

### Users

| Method | Endpoint | Description | Request Body | Success Response |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/users` | Get all users | None | `200 OK` (Array of users) |
| `GET` | `/users/:id` | Get a single user by UUID | None | `200 OK` (User object) |
| `POST` | `/users` | Create a new user | `{"name": "...", "email": "...", "password": "...", "avatarUrl"?: "..."}` | `201 Created` (Created user) |
| `PATCH` | `/users/:id` | Update user fields by UUID | `{"name"?: "...", "email"?: "...", "avatarUrl"?: "..."}` | `200 OK` (Updated user) |
| `DELETE` | `/users/:id` | Delete a user by UUID | None | `204 No Content` |

### Groups

| Method | Endpoint | Description | Request Body | Success Response |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/groups` | Get all groups | None | `200 OK` (Array of groups) |
| `GET` | `/groups/:id` | Get a single group by UUID | None | `200 OK` (Group object) |
| `POST` | `/groups` | Create a new group | `{"name": "...", "inviteCode"?: "...", "requireApproval"?: false, "membersCanInvite"?: true, "adminsCanCreateActivities"?: false}` | `201 Created` (Created group) |
| `PATCH` | `/groups/:id` | Update group settings by UUID | `{"name"?: "...", "inviteCode"?: "...", "requireApproval"?: boolean, "membersCanInvite"?: boolean, "adminsCanCreateActivities"?: boolean}` | `200 OK` (Updated group) |
| `DELETE` | `/groups/:id` | Delete a group by UUID | None | `204 No Content` |

### Group Members

| Method | Endpoint | Description | Request Body | Success Response |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/group-members` | Get group members (optional `?groupId=` or `?userId=`) | None | `200 OK` (Array of group members) |
| `GET` | `/group-members/:id` | Get a single group member by UUID | None | `200 OK` (Group member object) |
| `POST` | `/group-members` | Add a member to a group (`userId` from `req.user.userId`) | `{"groupId": "...", "role"?: "member", "status"?: "active", "muted"?: false}` | `201 Created` (Created group member) |
| `PATCH` | `/group-members/:id` | Update membership role, status, or mute state | `{"role"?: "owner" \| "admin" \| "member", "status"?: "pending" \| "active", "muted"?: boolean}` | `200 OK` (Updated group member) |
| `DELETE` | `/group-members/:id` | Remove a member from a group | None | `204 No Content` |

### Activities

| Method | Endpoint | Description | Request Body | Success Response |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/activities` | Get activities (optional `?groupId=` or `?createdBy=`) | None | `200 OK` (Array of activities) |
| `GET` | `/activities/:id` | Get a single activity by UUID | None | `200 OK` (Activity object) |
| `POST` | `/activities` | Create a new activity in a group (`createdBy` from `req.user.userId`) | `{"groupId": "...", "title": "...", "description"?: "...", "location"?: "...", "scheduledAt"?: "...", "status"?: "upcoming"}` | `201 Created` (Created activity) |
| `PATCH` | `/activities/:id` | Update activity details or status by UUID | `{"title"?: "...", "description"?: "...", "location"?: "...", "scheduledAt"?: "...", "status"?: "upcoming" \| "ongoing" \| "completed" \| "cancelled"}` | `200 OK` (Updated activity) |
| `DELETE` | `/activities/:id` | Delete an activity by UUID | None | `204 No Content` |

### Teams

| Method | Endpoint | Description | Request Body | Success Response |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/teams` | Get teams (optional `?activityId=`) | None | `200 OK` (Array of teams) |
| `GET` | `/teams/:id` | Get a single team by UUID | None | `200 OK` (Team object) |
| `POST` | `/teams` | Create a new team for an activity | `{"activityId": "...", "name": "...", "joinMode"?: "...", "status"?: "...", "pickDeadline"?: "...", "randomizeAfterDeadline"?: boolean, "capacity"?: number, "position"?: number}` | `201 Created` (Created team) |
| `PATCH` | `/teams/:id` | Update team fields by UUID | `{"name"?: "...", "joinMode"?: "...", "status"?: "...", "pickDeadline"?: "...", "randomizeAfterDeadline"?: boolean, "capacity"?: number, "position"?: number}` | `200 OK` (Updated team) |
| `DELETE` | `/teams/:id` | Delete a team by UUID | None | `204 No Content` |

### Team Members

| Method | Endpoint | Description | Request Body | Success Response |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/team-members` | Get team members (optional `?teamId=` or `?userId=`) | None | `200 OK` (Array of team members) |
| `GET` | `/team-members/:id` | Get a single team member by UUID | None | `200 OK` (Team member object) |
| `POST` | `/team-members` | Add a member to a team (`userId` from `req.user.userId`) | `{"teamId": "...", "placedBy"?: "..."}` | `201 Created` (Created team member) |
| `PATCH` | `/team-members/:id` | Update team member placement or read timestamp | `{"teamId"?: "...", "placedBy"?: "...", "lastReadAt"?: "..."}` | `200 OK` (Updated team member) |
| `DELETE` | `/team-members/:id` | Remove a member from a team | None | `204 No Content` |

### Messages

| Method | Endpoint | Description | Request Body | Success Response |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/messages` | Get messages (optional `?teamId=` or `?senderId=`) | None | `200 OK` (Array of messages) |
| `GET` | `/messages/:id` | Get a single message by UUID | None | `200 OK` (Message object) |
| `POST` | `/messages` | Send a message to a team (`senderId` from `req.user.userId`) | `{"teamId": "...", "type": "text" \| "shared_time", "body": "...", "sharedStart"?: "...", "sharedEnd"?: "..."}` | `201 Created` (Created message) |
| `PATCH` | `/messages/:id` | Update a message by UUID | `{"type"?: "text" \| "shared_time", "body"?: "...", "sharedStart"?: "...", "sharedEnd"?: "..."}` | `200 OK` (Updated message) |
| `DELETE` | `/messages/:id` | Delete a message by UUID | None | `204 No Content` |

### Availabilities

| Method | Endpoint | Description | Request Body | Success Response |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/availabilities` | Get availabilities (optional `?teamId=`, `?userId=`, or `?weekStart=`) | None | `200 OK` (Array of availabilities) |
| `GET` | `/availabilities/:id` | Get a single availability entry by UUID | None | `200 OK` (Availability object) |
| `POST` | `/availabilities` | Create a weekly availability slot (`userId` from `req.user.userId`) | `{"teamId": "...", "weekStart": "YYYY-MM-DD", "freeFrom": "...", "freeUntil": "..."}` | `201 Created` (Created availability) |
| `PATCH` | `/availabilities/:id` | Update an availability slot by UUID | `{"weekStart"?: "YYYY-MM-DD", "freeFrom"?: "...", "freeUntil"?: "..."}` | `200 OK` (Updated availability) |
| `DELETE` | `/availabilities/:id` | Delete an availability entry by UUID | None | `204 No Content` |