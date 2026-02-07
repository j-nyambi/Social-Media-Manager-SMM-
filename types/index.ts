export type UserRole = 'admin' | 'approver' | 'creator';

export type PostStatus = 'draft' | 'pending' | 'approved' | 'rejected' | 'published';

export type PlanningStage = 'idea' | 'in-progress' | 'ready-to-schedule' | 'ready-for-approval' | 'submitted';

export type Platform = 'instagram' | 'facebook' | 'twitter' | 'linkedin';

export type UserStatus = 'pending' | 'approved' | 'declined';

export interface User {
  id: string;
  name: string;
  surname: string;
  email: string;
  password: string;
  role: UserRole;
  avatar?: string;
  status: UserStatus;
  requestedAt?: Date;
  approvedBy?: string;
}

export interface InviteRequest {
  id: string;
  name: string;
  surname: string;
  email: string;
  password: string;
  message?: string;
  requestedAt: Date;
  status: 'pending' | 'approved' | 'declined';
  declineReason?: string;
}

export interface BrainstormMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  suggestions?: {
    captions?: string[];
    hashtags?: string[];
    imageTypes?: string[];
    commentTemplates?: string[];
  };
  timestamp: Date;
}

export interface BrainstormSession {
  id: string;
  title: string;
  messages: BrainstormMessage[];
  createdAt: Date;
  createdBy: string;
}

export interface Comment {
  id: string;
  postId: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  content: string;
  timestamp: Date;
  parentId?: string;
}

export interface Post {
  id: string;
  content: string;
  platforms: Platform[];
  status: PostStatus;
  planningStage?: PlanningStage;
  creatorId: string;
  creatorName: string;
  createdAt: Date;
  scheduledDate?: Date;
  publishedDate?: Date;
  eventName?: string;
  assignedApprovers: string[];
  images: string[];
  hashtags: string[];
  approvalHistory: {
    userId: string;
    userName: string;
    action: 'approved' | 'rejected' | 'requested_changes';
    timestamp: Date;
    comment?: string;
  }[];
}
