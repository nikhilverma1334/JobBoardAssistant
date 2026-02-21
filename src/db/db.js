import Dexie from 'dexie';

export const db = new Dexie('JobBoardAssistantDB');

db.version(2).stores({
    jobs: '++id, title, company, status, dateApplied, source, resumeUsed, createdAt, platform, externalId',
    dailyStats: 'date, searchCount, applicationCount'
});

export const STATUSES = {
    WISH_LIST: 'wishlist',
    APPLIED: 'applied',
    INTERVIEWING: 'interviewing',
    OFFER: 'offer',
    REJECTED: 'rejected'
};

export const COLUMNS = [
    { id: STATUSES.WISH_LIST, title: 'Wishlist', color: '#6366f1' },
    { id: STATUSES.APPLIED, title: 'Applied', color: '#3b82f6' },
    { id: STATUSES.INTERVIEWING, title: 'Interviewing', color: '#f59e0b' },
    { id: STATUSES.OFFER, title: 'Offer Received', color: '#10b981' },
    { id: STATUSES.REJECTED, title: 'Rejected', color: '#ef4444' }
];
