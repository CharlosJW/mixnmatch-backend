export type ActivityJoinMode = "self_pick" | "random" | "admin_assign";
export type ActivityStatus = "draft" | "picking" | "final";

export interface Activity {
  id: string;
  groupId: string;
  createdBy: string;
  name: string;
  joinMode: ActivityJoinMode;
  status: ActivityStatus;
  pickDeadline: Date | null;
  randomizeAfterDeadline: boolean;
}