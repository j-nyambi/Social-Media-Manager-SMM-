import { Post, InviteRequest, PostStatus } from '../types';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { PostCard } from './PostCard';
import { Calendar, CheckCircle, Clock, FileText, TrendingUp, UserPlus, Sparkles, ChevronRight } from 'lucide-react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';

interface DashboardAdminProps {
  posts: Post[];
  onPostClick: (post: Post) => void;
  onCreatePost: () => void;
  pendingInvites?: number;
  onViewInvites?: () => void;
  onOpenBrainstorm?: () => void;
  onViewPosts?: (filter: PostStatus | 'all' | 'this-week') => void;
}

export function DashboardAdmin({ posts, onPostClick, onCreatePost, pendingInvites = 0, onViewInvites, onOpenBrainstorm, onViewPosts }: DashboardAdminProps) {
  const pendingPosts = posts.filter(p => p.status === 'pending');
  const upcomingPosts = posts
    .filter(p => p.status === 'approved' && p.scheduledDate && new Date(p.scheduledDate) > new Date())
    .sort((a, b) => new Date(a.scheduledDate!).getTime() - new Date(b.scheduledDate!).getTime())
    .slice(0, 5);
  
  const recentPosts = posts
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  const stats: {
    title: string;
    value: number;
    icon: any;
    color: string;
    filter: PostStatus | 'all' | 'this-week';
    bgColor: string;
  }[] = [
    {
      title: 'Posts This Week',
      value: posts.filter(p => {
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        return new Date(p.createdAt) > weekAgo;
      }).length,
      icon: FileText,
      color: 'text-blue-600',
      bgColor: 'hover:bg-blue-50 hover:border-blue-200',
      filter: 'this-week',
    },
    {
      title: 'Pending Approvals',
      value: pendingPosts.length,
      icon: Clock,
      color: 'text-yellow-600',
      bgColor: 'hover:bg-yellow-50 hover:border-yellow-200',
      filter: 'pending',
    },
    {
      title: 'Approved',
      value: posts.filter(p => p.status === 'approved').length,
      icon: CheckCircle,
      color: 'text-green-600',
      bgColor: 'hover:bg-green-50 hover:border-green-200',
      filter: 'approved',
    },
    {
      title: 'Published',
      value: posts.filter(p => p.status === 'published').length,
      icon: TrendingUp,
      color: 'text-purple-600',
      bgColor: 'hover:bg-purple-50 hover:border-purple-200',
      filter: 'published',
    },
  ];

  return (
    <div className="p-8 space-y-8 h-full overflow-y-auto">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-display-md font-bold mb-2">Dashboard</h2>
          <p className="text-muted-foreground font-medium">Welcome back! Here's your overview.</p>
        </div>
        <Button onClick={onCreatePost} className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-lg font-semibold shadow-md">
          <FileText className="h-5 w-5 mr-2" />
          Create New Post
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card
              key={stat.title}
              className={`card-modern border-border/50 cursor-pointer transition-all ${stat.bgColor}`}
              onClick={() => onViewPosts?.(stat.filter)}
            >
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground font-semibold">{stat.title}</p>
                    <p className="mt-3 text-3xl font-bold">{stat.value}</p>
                  </div>
                  <div className="flex flex-col items-center gap-1">
                    <Icon className={`h-8 w-8 ${stat.color}`} />
                    <ChevronRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100" />
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Quick Actions */}
      {(pendingInvites > 0 || onOpenBrainstorm) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {pendingInvites > 0 && onViewInvites && (
            <Card className="border-yellow-500/30 bg-gradient-to-br from-yellow-500/5 to-transparent card-modern">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-yellow-500/10 rounded-xl">
                      <UserPlus className="h-6 w-6 text-yellow-600" />
                    </div>
                    <div>
                      <p className="font-semibold text-foreground">Pending Access Requests</p>
                      <p className="text-sm text-muted-foreground mt-1">
                        {pendingInvites} user{pendingInvites !== 1 ? 's' : ''} waiting for approval
                      </p>
                    </div>
                  </div>
                  <Button onClick={onViewInvites} variant="outline" size="sm" className="rounded-lg font-semibold">
                    Review
                    <Badge className="ml-2 bg-yellow-600">{pendingInvites}</Badge>
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {onOpenBrainstorm && (
            <Card className="border-primary/30 bg-gradient-to-br from-primary/5 to-transparent card-modern">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-primary/10 rounded-xl">
                      <Sparkles className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <p className="font-semibold text-foreground">AI Brainstorm Tool</p>
                      <p className="text-sm text-muted-foreground mt-1">
                        Generate content ideas with AI
                      </p>
                    </div>
                  </div>
                  <Button onClick={onOpenBrainstorm} variant="outline" size="sm" className="rounded-lg font-semibold">
                    Open
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="card-modern">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2 text-display-sm">
              <Clock className="h-6 w-6 text-yellow-600" />
              Pending Approvals
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {pendingPosts.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8 font-medium">
                No pending approvals
              </p>
            ) : (
              pendingPosts.map(post => (
                <PostCard 
                  key={post.id} 
                  post={post} 
                  onClick={() => onPostClick(post)}
                />
              ))
            )}
          </CardContent>
        </Card>

        <Card className="card-modern">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2 text-display-sm">
              <Calendar className="h-6 w-6 text-blue-600" />
              Upcoming Scheduled Posts
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {upcomingPosts.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8 font-medium">
                No upcoming posts
              </p>
            ) : (
              upcomingPosts.map(post => (
                <PostCard 
                  key={post.id} 
                  post={post} 
                  onClick={() => onPostClick(post)}
                />
              ))
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="card-modern">
        <CardHeader className="pb-4">
          <CardTitle className="text-display-sm">Recent Activity</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {recentPosts.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8 font-medium">
              No recent posts
            </p>
          ) : (
            recentPosts.map(post => (
              <PostCard 
                key={post.id} 
                post={post} 
                onClick={() => onPostClick(post)}
              />
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
