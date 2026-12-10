export type TeamMemberPlacedBy = "self" | "random" | "admin";

export interface TeamMember {
  id: string;
  teamId: string;
  activityId: string;
  userId: string;
  placedBy: TeamMemberPlacedBy;
  lastReadAt: Date | null;
  joinedAt: Date;
}