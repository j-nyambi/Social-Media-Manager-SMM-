'use client';

import { useState, useEffect } from 'react';
import { Post, PostStatus } from '../types';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { PostCard } from './PostCard';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';
import {
  FileText,
  Search,
  Filter,
  Grid3X3,
  List,
  Calendar,
} from 'lucide-react';
import { platformIconComponents, platformColors } from './PlatformIcons';

interface PostsViewProps {
  posts: Post[];
  onPostClick: (post: Post) => void;
  initialFilter?: PostStatus | 'all' | 'this-week';
}

const statusOptions = [
  { value: 'all', label: 'All Posts' },
  { value: 'draft', label: 'Drafts' },
  { value: 'pending', label: 'Pending Approval' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'published', label: 'Published' },
  { value: 'this-week', label: 'This Week' },
];

const statusColors: Record<string, string> = {
  draft: 'bg-gray-100 text-gray-800 border-gray-300',
  pending: 'bg-yellow-100 text-yellow-800 border-yellow-300',
  approved: 'bg-green-100 text-green-800 border-green-300',
  rejected: 'bg-red-100 text-red-800 border-red-300',
  published: 'bg-blue-100 text-blue-800 border-blue-300',
};

export function PostsView({ posts, onPostClick, initialFilter = 'all' }: PostsViewProps) {
  const [filter, setFilter] = useState<string>(initialFilter);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'scheduled'>('newest');

  useEffect(() => {
    setFilter(initialFilter);
  }, [initialFilter]);

  const filteredPosts = posts.filter(post => {
    // Search filter
    const matchesSearch = searchQuery === '' ||
      post.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.eventName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.hashtags.some(h => h.toLowerCase().includes(searchQuery.toLowerCase()));

    // Status filter
    let matchesStatus = true;
    if (filter === 'this-week') {
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      matchesStatus = new Date(post.createdAt) > weekAgo;
    } else if (filter !== 'all') {
      matchesStatus = post.status === filter;
    }

    return matchesSearch && matchesStatus;
  });

  // Sort posts
  const sortedPosts = [...filteredPosts].sort((a, b) => {
    if (sortBy === 'newest') {
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    } else if (sortBy === 'oldest') {
      return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    } else {
      // Sort by scheduled date
      if (!a.scheduledDate && !b.scheduledDate) return 0;
      if (!a.scheduledDate) return 1;
      if (!b.scheduledDate) return -1;
      return new Date(a.scheduledDate).getTime() - new Date(b.scheduledDate).getTime();
    }
  });

  const getStatusCount = (status: string) => {
    if (status === 'all') return posts.length;
    if (status === 'this-week') {
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      return posts.filter(p => new Date(p.createdAt) > weekAgo).length;
    }
    return posts.filter(p => p.status === status).length;
  };

  return (
    <div className="p-8 space-y-6 h-full overflow-y-auto">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-display-md font-bold mb-2">All Posts</h2>
          <p className="text-muted-foreground font-medium">
            Manage and view all your social media posts
          </p>
        </div>
      </div>

      {/* Filter Bar */}
      <Card className="card-modern">
        <CardContent className="p-4">
          <div className="flex flex-wrap gap-4 items-center">
            {/* Search */}
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search posts..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>

            {/* Status Filter */}
            <Select value={filter} onValueChange={setFilter}>
              <SelectTrigger className="w-[180px]">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                {statusOptions.map(option => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label} ({getStatusCount(option.value)})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Sort */}
            <Select value={sortBy} onValueChange={(v) => setSortBy(v as typeof sortBy)}>
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">Newest First</SelectItem>
                <SelectItem value="oldest">Oldest First</SelectItem>
                <SelectItem value="scheduled">By Schedule</SelectItem>
              </SelectContent>
            </Select>

            {/* View Mode Toggle */}
            <div className="flex border rounded-lg overflow-hidden">
              <Button
                variant={viewMode === 'list' ? 'secondary' : 'ghost'}
                size="sm"
                className="rounded-none"
                onClick={() => setViewMode('list')}
              >
                <List className="h-4 w-4" />
              </Button>
              <Button
                variant={viewMode === 'grid' ? 'secondary' : 'ghost'}
                size="sm"
                className="rounded-none"
                onClick={() => setViewMode('grid')}
              >
                <Grid3X3 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Status Pills */}
      <div className="flex flex-wrap gap-2">
        {statusOptions.map(option => (
          <Button
            key={option.value}
            variant={filter === option.value ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilter(option.value)}
            className="rounded-full"
          >
            {option.label}
            <Badge variant="secondary" className="ml-2 rounded-full">
              {getStatusCount(option.value)}
            </Badge>
          </Button>
        ))}
      </div>

      {/* Results Summary */}
      <div className="text-sm text-muted-foreground">
        Showing {sortedPosts.length} of {posts.length} posts
        {filter !== 'all' && ` • Filtered by: ${statusOptions.find(o => o.value === filter)?.label}`}
      </div>

      {/* Posts List/Grid */}
      {sortedPosts.length === 0 ? (
        <Card className="card-modern">
          <CardContent className="p-12 text-center">
            <FileText className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
            <h3 className="text-lg font-semibold mb-2">No posts found</h3>
            <p className="text-muted-foreground">
              {searchQuery
                ? 'Try adjusting your search or filter criteria'
                : 'Create your first post to get started'}
            </p>
          </CardContent>
        </Card>
      ) : viewMode === 'list' ? (
        <div className="space-y-3">
          {sortedPosts.map(post => (
            <Card
              key={post.id}
              className="card-modern cursor-pointer hover:shadow-lg transition-all"
              onClick={() => onPostClick(post)}
            >
              <CardContent className="p-4">
                <div className="flex items-start gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge className={statusColors[post.status]}>
                        {post.status}
                      </Badge>
                      {post.eventName && (
                        <Badge variant="outline">{post.eventName}</Badge>
                      )}
                      <span className="text-xs text-muted-foreground ml-auto">
                        {new Date(post.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-sm line-clamp-2 mb-2">{post.content}</p>
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        {post.platforms.map(p => {
                          const Icon = platformIconComponents[p];
                          return <Icon key={p} className={`h-3.5 w-3.5 ${platformColors[p]}`} />;
                        })}
                      </span>
                      {post.scheduledDate && (
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {new Date(post.scheduledDate).toLocaleDateString()}
                        </span>
                      )}
                      {post.hashtags.length > 0 && (
                        <span>
                          {post.hashtags.slice(0, 3).map(h => `#${h}`).join(' ')}
                          {post.hashtags.length > 3 && ` +${post.hashtags.length - 3}`}
                        </span>
                      )}
                    </div>
                  </div>
                  {post.images.length > 0 && (
                    <div className="w-16 h-16 rounded-lg overflow-hidden bg-muted flex-shrink-0">
                      <img
                        src={post.images[0]}
                        alt=""
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = 'none';
                        }}
                      />
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {sortedPosts.map(post => (
            <Card
              key={post.id}
              className="card-modern cursor-pointer hover:shadow-lg transition-all"
              onClick={() => onPostClick(post)}
            >
              {post.images.length > 0 && (
                <div className="h-40 overflow-hidden rounded-t-xl">
                  <img
                    src={post.images[0]}
                    alt=""
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).parentElement!.style.display = 'none';
                    }}
                  />
                </div>
              )}
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Badge className={statusColors[post.status]}>
                    {post.status}
                  </Badge>
                  <span className="text-xs text-muted-foreground ml-auto">
                    {new Date(post.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-sm line-clamp-3 mb-2">{post.content}</p>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  {post.platforms.map(p => {
                    const Icon = platformIconComponents[p];
                    return <Icon key={p} className={`h-3.5 w-3.5 ${platformColors[p]}`} />;
                  })}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
