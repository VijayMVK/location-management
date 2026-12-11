export interface UpdateStatusParams {
    newStatus: 'NOT_APPROVED' | 'PENDING_APPROVAL' | 'APPROVED';
    layoutIds: number[];
    reason?: string;
}
