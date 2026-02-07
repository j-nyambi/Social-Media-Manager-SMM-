import { useState } from 'react';
import { Post } from '../types';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { PostCard } from './PostCard';
import { Input } from './ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Clock, Search } from 'lucide-react';

interface ApprovalQueueProps {
  posts: Post[];
  onPostClick: (post: Post) => void;
  onApprove: (postId: string) => void;
  onReject: (postId: string) => void;
}

export function ApprovalQueue({ posts, onPostClick, onApprove, onReject }: ApprovalQueueProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [platformFilter, setPlatformFilter] = useState('all');
  const [eventFilter, setEventFilter] = useState('all');

  const pendingPosts = posts.filter(p => p.status === 'pending');
  
  const events = Array.from(new Set(posts.map(p => p.eventName).filter(Boolean)));

  const filteredPosts = pendingPosts.filter(post => {
    const matchesSearch = post.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         post.creatorName.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesPlatform = platformFilter === 'all' || 
                           post.platforms.includes(platformFilter as any);
    
    const matchesEvent = eventFilter === 'all' || post.eventName === eventFilter;
    
    return matchesSearch && matchesPlatform && matchesEvent;
  });

  return (
    <div className="p-6 space-y-6">
      <div>
        <h2>Approval Queue</h2>
        <p className="text-muted-foreground">Review and approve pending posts</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Pending Approvals ({filteredPosts.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search posts..."
                className="pl-10"
              />
            </div>
            
            <Select value={platformFilter} onValueChange={setPlatformFilter}>
              <SelectTrigger className="w-full md:w-[180px]">
                <SelectValue placeholder="Platform" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Platforms</SelectItem>
                <SelectItem value="instagram">Instagram</SelectItem>
                <SelectItem value="facebook">Facebook</SelectItem>
                <SelectItem value="twitter">Twitter</SelectItem>
                <SelectItem value="linkedin">LinkedIn</SelectItem>
              </SelectContent>
            </Select>

            <Select value={eventFilter} onValueChange={setEventFilter}>
              <SelectTrigger className="w-full md:w-[180px]">
                <SelectValue placeholder="Event" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Events</SelectItem>
                {events.map(event => (
                  <SelectItem key={event} value={event!}>
                    {event}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-3">
            {filteredPosts.length === 0 ? (
              <div className="text-center py-12">
                <Clock className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                <p className="text-muted-foreground">
                  {pendingPosts.length === 0 
                    ? 'No pending approvals' 
                    : 'No posts match your filters'}
                </p>
              </div>
            ) : (
              filteredPosts.map(post => (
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
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
