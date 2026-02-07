import { User, Post, Comment, InviteRequest, BrainstormSession } from '../types';

const STORAGE_KEYS = {
  users: 'ssm_users',
  inviteRequests: 'ssm_invite_requests',
  currentUser: 'ssm_current_user',
  posts: 'ssm_posts',
  comments: 'ssm_comments',
  brainstormSessions: 'ssm_brainstorm_sessions',
} as const;

// Generic storage helpers
function getItem<T>(key: string): T | null {
  if (typeof window === 'undefined') return null;
  try {
    const item = localStorage.getItem(key);
    if (!item) return null;
    return JSON.parse(item, (key, value) => {
      // Convert date strings back to Date objects
      if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(value)) {
        return new Date(value);
      }
      return value;
    });
  } catch (error) {
    console.error(`Error reading ${key} from localStorage:`, error);
    return null;
  }
}

function setItem<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(`Error writing ${key} to localStorage:`, error);
  }
}

function removeItem(key: string): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(key);
  } catch (error) {
    console.error(`Error removing ${key} from localStorage:`, error);
  }
}

// Users
export function getStoredUsers(): User[] | null {
  return getItem<User[]>(STORAGE_KEYS.users);
}

export function setStoredUsers(users: User[]): void {
  setItem(STORAGE_KEYS.users, users);
}

// Current User
export function getStoredCurrentUser(): User | null {
  return getItem<User>(STORAGE_KEYS.currentUser);
}

export function setStoredCurrentUser(user: User | null): void {
  if (user) {
    setItem(STORAGE_KEYS.currentUser, user);
  } else {
    removeItem(STORAGE_KEYS.currentUser);
  }
}

// Invite Requests
export function getStoredInviteRequests(): InviteRequest[] | null {
  return getItem<InviteRequest[]>(STORAGE_KEYS.inviteRequests);
}

export function setStoredInviteRequests(requests: InviteRequest[]): void {
  setItem(STORAGE_KEYS.inviteRequests, requests);
}

// Posts
export function getStoredPosts(): Post[] | null {
  return getItem<Post[]>(STORAGE_KEYS.posts);
}

export function setStoredPosts(posts: Post[]): void {
  setItem(STORAGE_KEYS.posts, posts);
}

// Comments
export function getStoredComments(): Comment[] | null {
  return getItem<Comment[]>(STORAGE_KEYS.comments);
}

export function setStoredComments(comments: Comment[]): void {
  setItem(STORAGE_KEYS.comments, comments);
}

// Brainstorm Sessions
export function getStoredBrainstormSessions(): BrainstormSession[] | null {
  return getItem<BrainstormSession[]>(STORAGE_KEYS.brainstormSessions);
}

export function setStoredBrainstormSessions(sessions: BrainstormSession[]): void {
  setItem(STORAGE_KEYS.brainstormSessions, sessions);
}

// Clear all stored data
export function clearAllStoredData(): void {
  Object.values(STORAGE_KEYS).forEach(key => removeItem(key));
}

// Check if storage has been initialized
export function hasStoredData(): boolean {
  return getStoredUsers() !== null;
}
