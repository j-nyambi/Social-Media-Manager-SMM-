import { Post } from '../types';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { PostCard } from './PostCard';
import { Clock, CheckCircle, AlertCircle } from 'lucide-react';

interface DashboardApproverProps {
  posts: Post[];
  currentUserId: string;
  onPostClick: (post: Post) => void;
  onApprove: (postId: string) => void;
  onReject: (postId: string) => void;
}

export function DashboardApprover({ 
  posts, 
  currentUserId, 
  onPostClick, 
  onApprove, 
  onReject 
}: DashboardApproverProps) {
  const assignedPosts = posts.filter(p => 
    p.assignedApprovers.includes(currentUserId)
  );
  
  const pendingPosts = assignedPosts.filter(p => p.status === 'pending');
  const recentlyReviewed = assignedPosts
    .filter(p => p.status !== 'pending' && p.status !== 'draft')
    .sort((a, b) => {
      const aLastAction = a.approvalHistory[a.approvalHistory.length - 1];
      const bLastAction = b.approvalHistory[b.approvalHistory.length - 1];
      return new Date(bLastAction?.timestamp || 0).getTime() - new Date(aLastAction?.timestamp || 0).getTime();
    })
    .slice(0, 5);

  const stats = [
    {
      title: 'Pending Review',
      value: pendingPosts.length,
      icon: Clock,
      color: 'text-yellow-600',
    },
    {
      title: 'Approved This Week',
      value: assignedPosts.filter(p => {
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        return p.status === 'approved' && 
               p.approvalHistory.some(h => 
                 h.userId === currentUserId && 
                 h.action === 'approved' && 
                 new Date(h.timestamp) > weekAgo
               );
      }).length,
      icon: CheckCircle,
      color: 'text-green-600',
    },
    {
      title: 'Total Assigned',
      value: assignedPosts.length,
      icon: AlertCircle,
      color: 'text-blue-600',
    },
  ];

  return (
    <div className="p-6 space-y-6">
      <div>
        <h2>Approval Dashboard</h2>
        <p className="text-muted-foreground">Review and approve assigned posts.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.title}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">{stat.title}</p>
                    <p className="mt-2">{stat.value}</p>
                  </div>
                  <Icon className={`h-8 w-8 ${stat.color}`} />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Pending Approvals ({pendingPosts.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {pendingPosts.length === 0 ? (
            <div className="text-center py-8">
              <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-3" />
              <p className="text-muted-foreground">All caught up! No pending approvals.</p>
            </div>
          ) : (
            pendingPosts.map(post => (
              <PostCard 
                key={post.id} 
                post={post} 
                onClick={() => onPostClick(post)}
                showActions
                onApprove={onApprove}
                onReject={onReject}
              />
            ))
          )}
        </CardContent>
      </Card>

      {recentlyReviewed.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Recently Reviewed</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {recentlyReviewed.map(post => (
              <PostCard 
                key={post.id} 
                post={post} 
                onClick={() => onPostClick(post)}
              />
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
