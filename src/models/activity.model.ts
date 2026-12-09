export type ActivityStatus = 'upcoming' | 'ongoing' | 'completed' | 'cancelled';

export interface Activity {
  id: string;
  groupId: string;
  createdBy: string;
  title: string;
  description: string | null;
  location: string | null;
  scheduledAt: Date | null;
  status: ActivityStatus;
  createdAt: Date;
}