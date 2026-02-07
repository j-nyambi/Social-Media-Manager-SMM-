'use client';

import { useState, useEffect } from 'react';
import { User, Post, Comment, UserRole, PostStatus, InviteRequest, BrainstormSession, Platform } from './types';
import { mockUsers, mockPosts, mockComments, mockInviteRequests } from './lib/mock-data';
import {
  getStoredUsers,
  setStoredUsers,
  getStoredPosts,
  setStoredPosts,
  getStoredComments,
  setStoredComments,
  getStoredInviteRequests,
  setStoredInviteRequests,
  getStoredCurrentUser,
  setStoredCurrentUser,
  getStoredBrainstormSessions,
  setStoredBrainstormSessions,
  hasStoredData,
} from './lib/storage';
import { AuthPage } from './components/auth/AuthPage';
import { TopBar } from './components/TopBar';
import { DashboardAdmin } from './components/DashboardAdmin';
import { DashboardApprover } from './components/DashboardApprover';
import { EnhancedCalendar } from './components/calendar/EnhancedCalendar';
import { KanbanBoard } from './components/KanbanBoard';
import { PostCreationDialog, PostFormData } from './components/PostCreationDialog';
import { PostDetailView } from './components/PostDetailView';
import { ApprovalQueue } from './components/ApprovalQueue';
import { UserManagement } from './components/UserManagement';
import { InviteRequestsPanel } from './components/admin/InviteRequestsPanel';
import { BrainstormTool } from './components/brainstorm/BrainstormTool';
import { PostsView } from './components/PostsView';
import { Button } from './components/ui/button';
import { Toaster, toast } from 'sonner';
import {
  LayoutDashboard,
  Calendar,
  Clock,
  Users,
  FileText,
  Kanban,
  UserPlus,
  Sparkles,
  Files,
} from 'lucide-react';

type View = 'dashboard' | 'calendar' | 'kanban' | 'approval-queue' | 'post-detail' | 'user-management' | 'invite-requests' | 'brainstorm' | 'posts';

export default function App() {
  const [mounted, setMounted] = useState(false);

  // Initialize state from localStorage or mock data
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [posts, setPosts] = useState<Post[]>(mockPosts);
  const [comments, setComments] = useState<Comment[]>(mockComments);
  const [users, setUsers] = useState<User[]>(mockUsers);
  const [inviteRequests, setInviteRequests] = useState<InviteRequest[]>(mockInviteRequests);
  const [brainstormSessions, setBrainstormSessions] = useState<BrainstormSession[]>([]);
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [postsFilter, setPostsFilter] = useState<PostStatus | 'all' | 'this-week'>('all');
  const [editingPost, setEditingPost] = useState<Post | null>(null);
  const [createPostInitialDate, setCreatePostInitialDate] = useState<Date | undefined>();

  // Load from localStorage on mount
  useEffect(() => {
    const storedUsers = getStoredUsers();
    const storedPosts = getStoredPosts();
    const storedComments = getStoredComments();
    const storedInviteRequests = getStoredInviteRequests();
    const storedCurrentUser = getStoredCurrentUser();
    const storedBrainstormSessions = getStoredBrainstormSessions();

    if (storedUsers) setUsers(storedUsers);
    if (storedPosts) setPosts(storedPosts);
    if (storedComments) setComments(storedComments);
    if (storedInviteRequests) setInviteRequests(storedInviteRequests);
    if (storedCurrentUser) setCurrentUser(storedCurrentUser);
    if (storedBrainstormSessions) setBrainstormSessions(storedBrainstormSessions);

    setMounted(true);
  }, []);

  // Persist state to localStorage
  useEffect(() => {
    setStoredUsers(users);
  }, [users]);

  useEffect(() => {
    setStoredPosts(posts);
  }, [posts]);

  useEffect(() => {
    setStoredComments(comments);
  }, [comments]);

  useEffect(() => {
    setStoredInviteRequests(inviteRequests);
  }, [inviteRequests]);

  useEffect(() => {
    setStoredCurrentUser(currentUser);
  }, [currentUser]);

  useEffect(() => {
    setStoredBrainstormSessions(brainstormSessions);
  }, [brainstormSessions]);

  // Handle invite requests
  const handleInviteRequest = (requestData: Omit<InviteRequest, 'id' | 'requestedAt' | 'status'>) => {
    const newRequest: InviteRequest = {
      id: String(Date.now()),
      ...requestData,
      requestedAt: new Date(),
      status: 'pending',
    };
    setInviteRequests([...inviteRequests, newRequest]);
    toast.success('Access request submitted successfully!');
  };

  const handleApproveInvite = (requestId: string, role: UserRole) => {
    const request = inviteRequests.find(r => r.id === requestId);
    if (!request) return;

    // Create new user from request
    const newUser: User = {
      id: String(Date.now()),
      name: request.name,
      surname: request.surname,
      email: request.email,
      password: request.password,
      role,
      status: 'approved',
      requestedAt: request.requestedAt,
      approvedBy: currentUser?.id,
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${request.email}`,
    };

    setUsers([...users, newUser]);
    setInviteRequests(inviteRequests.map(r =>
      r.id === requestId ? { ...r, status: 'approved' } : r
    ));
    toast.success(`${request.name} ${request.surname} has been approved as ${role}!`);
  };

  const handleDeclineInvite = (requestId: string, reason?: string) => {
    setInviteRequests(inviteRequests.map(r =>
      r.id === requestId ? { ...r, status: 'declined', declineReason: reason } : r
    ));
    toast.success('Request declined');
  };

  // Handle login/logout
  const handleLogin = (user: User) => {
    setCurrentUser(user);
    setCurrentView('dashboard');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setCurrentView('dashboard');
  };

  if (!currentUser) {
    return (
      <AuthPage
        users={users}
        inviteRequests={inviteRequests}
        onLogin={handleLogin}
        onInviteRequest={handleInviteRequest}
      />
    );
  }

  const handleCreatePost = (data: PostFormData) => {
    const isSubmittingForApproval = data.assignedApprovers.length > 0;

    const newPost: Post = {
      id: String(Date.now()),
      ...data,
      status: isSubmittingForApproval ? 'pending' : 'draft',
      planningStage: isSubmittingForApproval ? 'submitted' : 'idea',
      creatorId: currentUser.id,
      creatorName: currentUser.name,
      createdAt: new Date(),
      approvalHistory: [],
    };
    setPosts([newPost, ...posts]);
    setIsCreateDialogOpen(false);
    setCreatePostInitialDate(undefined);
    toast.success(isSubmittingForApproval ? 'Post submitted for approval!' : 'Idea created successfully!');
  };

  const handleEditPost = (data: PostFormData) => {
    if (!editingPost) return;

    const isSubmittingForApproval = data.assignedApprovers.length > 0;
    const wasInPlanning = editingPost.planningStage && editingPost.planningStage !== 'submitted';

    const updatedPost = {
      ...editingPost,
      ...data,
      status: isSubmittingForApproval ? 'pending' as PostStatus : editingPost.status,
      planningStage: isSubmittingForApproval ? 'submitted' as import('./types').PlanningStage : editingPost.planningStage,
    };

    setPosts(posts.map(p =>
      p.id === editingPost.id
        ? updatedPost
        : p
    ));
    setEditingPost(null);
    if (selectedPost?.id === editingPost.id) {
      setSelectedPost(updatedPost);
    }

    if (wasInPlanning && isSubmittingForApproval) {
      toast.success('Post submitted for approval!');
    } else {
      toast.success('Post updated successfully!');
    }
  };

  const handleApprove = (postId: string) => {
    setPosts(posts.map(p =>
      p.id === postId
        ? {
            ...p,
            status: 'approved' as PostStatus,
            approvalHistory: [
              ...p.approvalHistory,
              {
                userId: currentUser.id,
                userName: currentUser.name,
                action: 'approved' as const,
                timestamp: new Date(),
              }
            ]
          }
        : p
    ));
    if (selectedPost?.id === postId) {
      const updatedPost = posts.find(p => p.id === postId);
      if (updatedPost) {
        setSelectedPost({
          ...updatedPost,
          status: 'approved',
        });
      }
    }
    toast.success('Post approved!');
  };

  const handleReject = (postId: string, comment?: string) => {
    setPosts(posts.map(p =>
      p.id === postId
        ? {
            ...p,
            status: 'rejected' as PostStatus,
            approvalHistory: [
              ...p.approvalHistory,
              {
                userId: currentUser.id,
                userName: currentUser.name,
                action: 'rejected' as const,
                timestamp: new Date(),
                comment,
              }
            ]
          }
        : p
    ));
    if (selectedPost?.id === postId) {
      const updatedPost = posts.find(p => p.id === postId);
      if (updatedPost) {
        setSelectedPost({
          ...updatedPost,
          status: 'rejected',
        });
      }
    }
    toast.success('Post rejected');
  };

  const handleDeletePost = (postId: string) => {
    setPosts(posts.filter(p => p.id !== postId));
    setSelectedPost(null);
    setCurrentView('dashboard');
    toast.success('Post deleted');
  };

  const handleAddComment = (postId: string, content: string, parentId?: string) => {
    const newComment: Comment = {
      id: String(Date.now()),
      postId,
      userId: currentUser.id,
      userName: currentUser.name,
      content,
      timestamp: new Date(),
      parentId,
    };
    setComments([...comments, newComment]);
  };

  const handlePostClick = (post: Post) => {
    setSelectedPost(post);
    setCurrentView('post-detail');
  };

  const handleAddUser = (userData: Omit<User, 'id'>) => {
    const newUser: User = {
      id: String(Date.now()),
      ...userData,
    };
    setUsers([...users, newUser]);
    toast.success('User added successfully!');
  };

  const handleRemoveUser = (userId: string) => {
    setUsers(users.filter(u => u.id !== userId));
    toast.success('User removed');
  };

  const handleUpdateUserRole = (userId: string, role: UserRole) => {
    setUsers(users.map(u => u.id === userId ? { ...u, role } : u));
    toast.success('User role updated');
  };

  const handlePlanningStageChange = (postId: string, newStage: import('./types').PlanningStage) => {
    setPosts(posts.map(p =>
      p.id === postId
        ? { ...p, planningStage: newStage }
        : p
    ));

    const stageLabels = {
      'idea': 'Ideas',
      'in-progress': 'In Progress',
      'ready-to-schedule': 'Ready to Schedule',
      'ready-for-approval': 'Ready for Approval',
      'submitted': 'Submitted'
    };

    toast.success(`Post moved to ${stageLabels[newStage]}`);
  };

  const handleDateChange = (postId: string, newDate: Date) => {
    setPosts(posts.map(p =>
      p.id === postId
        ? { ...p, scheduledDate: newDate }
        : p
    ));
    toast.success('Post rescheduled');
  };

  const handleOpenCreatePost = (initialDate?: Date) => {
    setCreatePostInitialDate(initialDate);
    setIsCreateDialogOpen(true);
  };

  // Brainstorm handlers
  const handleSaveBrainstormSession = (session: BrainstormSession) => {
    const existingIndex = brainstormSessions.findIndex(s => s.id === session.id);
    if (existingIndex >= 0) {
      setBrainstormSessions(brainstormSessions.map((s, i) =>
        i === existingIndex ? session : s
      ));
    } else {
      setBrainstormSessions([session, ...brainstormSessions]);
    }
  };

  const handleDeleteBrainstormSession = (sessionId: string) => {
    setBrainstormSessions(brainstormSessions.filter(s => s.id !== sessionId));
    toast.success('Session deleted');
  };

  const handleCreatePostFromBrainstorm = (data: {
    content: string;
    platforms: Platform[];
    scheduledDate?: Date;
    eventName?: string;
    hashtags: string[];
  }) => {
    const newPost: Post = {
      id: String(Date.now()),
      content: data.content,
      platforms: data.platforms,
      scheduledDate: data.scheduledDate,
      eventName: data.eventName,
      hashtags: data.hashtags,
      status: 'draft',
      planningStage: 'idea',
      creatorId: currentUser.id,
      creatorName: currentUser.name,
      createdAt: new Date(),
      assignedApprovers: [],
      images: [],
      approvalHistory: [],
    };
    setPosts([newPost, ...posts]);
    toast.success('Post created from brainstorm!');
  };

  const pendingCount = posts.filter(p =>
    p.status === 'pending' &&
    (currentUser.role === 'admin' || p.assignedApprovers.includes(currentUser.id))
  ).length;

  const pendingInviteCount = inviteRequests.filter(r => r.status === 'pending').length;

  // Handler to navigate to posts with a specific filter
  const handleViewPosts = (filter: PostStatus | 'all' | 'this-week') => {
    setPostsFilter(filter);
    setCurrentView('posts');
  };

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['admin', 'approver', 'creator'] },
    { id: 'posts', label: 'All Posts', icon: Files, roles: ['admin', 'creator'] },
    { id: 'kanban', label: 'Kanban Board', icon: Kanban, roles: ['admin', 'creator'] },
    { id: 'calendar', label: 'Calendar', icon: Calendar, roles: ['admin', 'creator'] },
    { id: 'brainstorm', label: 'Brainstorm', icon: Sparkles, roles: ['admin', 'creator'] },
    { id: 'approval-queue', label: 'Approval Queue', icon: Clock, roles: ['admin', 'approver'] },
    { id: 'invite-requests', label: 'Invite Requests', icon: UserPlus, roles: ['admin'], badge: pendingInviteCount },
    { id: 'user-management', label: 'User Management', icon: Users, roles: ['admin'] },
  ];

  const filteredNavItems = navItems.filter(item =>
    item.roles.includes(currentUser.role)
  );

  // Show login page if not authenticated
  if (!currentUser) {
    return (
      <AuthPage
        users={users}
        inviteRequests={inviteRequests}
        onLogin={handleLogin}
        onInviteRequest={handleInviteRequest}
      />
    );
  }

  // Don't render until mounted to prevent hydration mismatch
  if (!mounted) {
    return <div className="h-screen w-screen bg-background" />;
  }

  return (
    <div className="h-screen flex flex-col bg-gradient-to-br from-background via-background to-muted/20">
      <Toaster position="top-right" />
      <TopBar
        currentUser={{
          name: `${currentUser.name} ${currentUser.surname}`,
          role: currentUser.role,
        }}
        notificationCount={pendingCount + (currentUser.role === 'admin' ? pendingInviteCount : 0)}
        onLogout={handleLogout}
      />

      <div className="flex-1 flex overflow-hidden gap-0.5 p-2">
        <div className="w-72 bg-sidebar border-r border-sidebar-border rounded-xl flex flex-col shadow-sm">
          <div className="p-6">
            <h1 className="text-display-sm text-sidebar-foreground">Navigator</h1>
          </div>
          
          <nav className="flex-1 px-3 space-y-1.5 overflow-y-auto">
            {filteredNavItems.map(item => {
              const Icon = item.icon;
              const isActive = currentView === item.id;
              const badge = item.id === 'approval-queue' ? pendingCount : (item as any).badge;
              return (
                <Button
                  key={item.id}
                  variant={isActive ? 'secondary' : 'ghost'}
                  className={`w-full justify-start rounded-lg transition-all ${
                    isActive 
                      ? 'bg-sidebar-accent text-sidebar-accent-foreground shadow-sm' 
                      : 'text-sidebar-foreground hover:bg-sidebar-accent/50'
                  }`}
                  onClick={() => setCurrentView(item.id as View)}
                >
                  <Icon className="h-5 w-5 mr-3" />
                  <span className="font-medium">{item.label}</span>
                  {badge > 0 && (
                    <span className="ml-auto bg-destructive text-destructive-foreground rounded-full px-2.5 py-0.5 text-xs font-semibold animate-pulse">
                      {badge}
                    </span>
                  )}
                </Button>
              );
            })}
          </nav>
          {(currentUser.role === 'admin' || currentUser.role === 'creator') && (
            <div className="p-4 border-t border-sidebar-border">
              <Button
                className="w-full bg-primary text-primary-foreground hover:bg-primary/90 rounded-lg font-semibold shadow-md transition-all"
                onClick={() => handleOpenCreatePost()}
              >
                <FileText className="h-5 w-5 mr-2" />
                New Post
              </Button>
            </div>
          )}
        </div>

        <div className="flex-1 overflow-y-auto bg-card/30 rounded-xl">
          <div className="h-full">
            {currentView === 'dashboard' && currentUser.role === 'admin' && (
              <DashboardAdmin
                posts={posts}
                onPostClick={handlePostClick}
                onCreatePost={() => handleOpenCreatePost()}
                pendingInvites={pendingInviteCount}
                onViewInvites={() => setCurrentView('invite-requests')}
                onOpenBrainstorm={() => setCurrentView('brainstorm')}
                onViewPosts={handleViewPosts}
              />
            )}

            {currentView === 'dashboard' && currentUser.role === 'approver' && (
              <DashboardApprover
                posts={posts}
                currentUserId={currentUser.id}
                onPostClick={handlePostClick}
                onApprove={handleApprove}
                onReject={handleReject}
              />
            )}

            {currentView === 'dashboard' && currentUser.role === 'creator' && (
              <DashboardAdmin
                posts={posts.filter(p => p.creatorId === currentUser.id)}
                onPostClick={handlePostClick}
                onCreatePost={() => handleOpenCreatePost()}
                onOpenBrainstorm={() => setCurrentView('brainstorm')}
                onViewPosts={handleViewPosts}
              />
            )}

          {currentView === 'kanban' && (
            <KanbanBoard
              posts={posts}
              onPostClick={handlePostClick}
              onPlanningStageChange={handlePlanningStageChange}
              onCreatePost={() => handleOpenCreatePost()}
              currentUserId={currentUser.id}
            />
          )}

          {currentView === 'calendar' && (
            <EnhancedCalendar
              posts={posts}
              onPostClick={handlePostClick}
              onDateChange={handleDateChange}
              onCreatePost={handleOpenCreatePost}
              userRole={currentUser.role}
            />
          )}

          {currentView === 'brainstorm' && (
            <BrainstormTool
              currentUserId={currentUser.id}
              sessions={brainstormSessions.filter(s => s.createdBy === currentUser.id)}
              onSaveSession={handleSaveBrainstormSession}
              onDeleteSession={handleDeleteBrainstormSession}
              onCreatePost={handleCreatePostFromBrainstorm}
            />
          )}

          {currentView === 'approval-queue' && (
            <ApprovalQueue
              posts={posts}
              onPostClick={handlePostClick}
              onApprove={handleApprove}
              onReject={handleReject}
            />
          )}

          {currentView === 'invite-requests' && (
            <InviteRequestsPanel
              requests={inviteRequests}
              onApprove={handleApproveInvite}
              onDecline={handleDeclineInvite}
            />
          )}

          {currentView === 'posts' && (
            <PostsView
              posts={currentUser.role === 'creator' ? posts.filter(p => p.creatorId === currentUser.id) : posts}
              onPostClick={handlePostClick}
              initialFilter={postsFilter}
            />
          )}

            {currentView === 'post-detail' && selectedPost && (
              <PostDetailView
                post={selectedPost}
                comments={comments.filter(c => c.postId === selectedPost.id)}
                currentUser={currentUser}
                onClose={() => setCurrentView('dashboard')}
                onApprove={handleApprove}
                onReject={handleReject}
                onEdit={(postId) => {
                  const post = posts.find(p => p.id === postId);
                  if (post) {
                    setEditingPost(post);
                  }
                }}
                onDelete={handleDeletePost}
                onAddComment={(content, parentId) => handleAddComment(selectedPost.id, content, parentId)}
              />
            )}

            {currentView === 'user-management' && (
              <UserManagement
                users={users}
                onAddUser={handleAddUser}
                onRemoveUser={handleRemoveUser}
                onUpdateUserRole={handleUpdateUserRole}
              />
            )}
          </div>
        </div>
      </div>

      <PostCreationDialog
        open={isCreateDialogOpen || !!editingPost}
        onClose={() => {
          setIsCreateDialogOpen(false);
          setEditingPost(null);
          setCreatePostInitialDate(undefined);
        }}
        onSubmit={editingPost ? handleEditPost : handleCreatePost}
        users={users}
        editData={editingPost ? {
          id: editingPost.id,
          content: editingPost.content,
          platforms: editingPost.platforms,
          scheduledDate: editingPost.scheduledDate,
          eventName: editingPost.eventName || '',
          assignedApprovers: editingPost.assignedApprovers,
          images: editingPost.images,
          hashtags: editingPost.hashtags,
        } : createPostInitialDate ? {
          id: '',
          content: '',
          platforms: [],
          scheduledDate: createPostInitialDate,
          eventName: '',
          assignedApprovers: [],
          images: [],
          hashtags: [],
        } : undefined}
      />
    </div>
  );
}
