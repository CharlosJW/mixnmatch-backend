import express from 'express';
import userRoutes from './routes/user.route.js';
import groupRoutes from './routes/group.route.js';
import groupMemberRoutes from './routes/group_member.route.js';
import activityRoutes from './routes/activity.route.js';
import teamRoutes from './routes/team.route.js';
import teamMemberRoutes from './routes//team_member.route.js';
import messageRoutes from './routes/message.route.js'
import availabilityRoutes from './routes/availability.route.js'
import authRoutes from './routes/auth.route.js'
import { errorMiddleware } from './middleware/error.middleware.js';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.get('/', (_req, res) => {
  res.json({ message: 'API is running' });
});

app.get('/hc', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use('/users', userRoutes);
app.use('/groups', groupRoutes);
app.use('/groupmembers', groupMemberRoutes);
app.use('/activities', activityRoutes);
app.use('/teams', teamRoutes);
app.use('/teamMembers', teamMemberRoutes);
app.use('/messages', messageRoutes);
app.use('/availabilities', availabilityRoutes);
app.use('/auth', authRoutes);

app.use(errorMiddleware);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

export default app;