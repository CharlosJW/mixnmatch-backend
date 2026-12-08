export type GroupMemberRole = 'owner' | 'admin' | 'member';
export type GroupMemberStatus = 'pending' | 'active';

export interface GroupMember {
    id: string,
    groupId: string,
    userId: string,
    role: GroupMemberRole,
    status: GroupMemberStatus,
    muted: boolean,
    joinedAt: Date,
}