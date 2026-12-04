export interface Group{
    id: string,
    name: string,
    inviteCode: string,
    requireApproval: boolean,
    membersCanInvite: boolean,
    adminsCanCreateActivities: boolean,
    createdAt: Date
}