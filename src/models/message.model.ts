export type MessageType = "text" | "shared_time";

export interface Message {
  id: string;
  teamId: string;
  senderId: string;
  type: MessageType;
  body: string;
  sharedStart: Date | null;
  sharedEnd: Date | null;
  sentAt: Date;
}