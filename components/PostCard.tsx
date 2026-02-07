import { Post } from '../types';
import { Card, CardContent } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Calendar, CheckCircle, Clock, XCircle, FileText, Image as ImageIcon } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { platformIconComponents, platformColors } from './PlatformIcons';

interface PostCardProps {
  post: Post;
  onClick?: () => void;
  showActions?: boolean;
  onApprove?: (postId: string) => void;
  onReject?: (postId: string) => void;
}

const statusConfig = {
  draft: { color: 'bg-gray-500', label: 'Draft', icon: FileText },
  pending: { color: 'bg-yellow-500', label: 'Pending Approval', icon: Clock },
  approved: { color: 'bg-green-500', label: 'Approved', icon: CheckCircle },
  rejected: { color: 'bg-red-500', label: 'Rejected', icon: XCircle },
  published: { color: 'bg-blue-500', label: 'Published', icon: CheckCircle },
};


export function PostCard({ post, onClick, showActions, onApprove, onReject }: PostCardProps) {
  const status = statusConfig[post.status];
  const StatusIcon = status.icon;

  return (
    <Card className="cursor-pointer hover:shadow-lg transition-all duration-300 hover:border-primary/30 bg-card/80 backdrop-blur-sm border border-border/50" onClick={onClick}>
      <CardContent className="p-5">
        <div className="flex gap-4">
          {post.images.length > 0 && (
            <div className="w-24 h-24 rounded-lg overflow-hidden flex-shrink-0 bg-gradient-to-br from-muted to-muted/50 ring-1 ring-border/20">
              <ImageWithFallback 
                src={post.images[0]} 
                alt="Post preview"
                className="w-full h-full object-cover"
              />
            </div>
          )}
          {post.images.length === 0 && (
            <div className="w-24 h-24 rounded-lg flex-shrink-0 bg-gradient-to-br from-muted to-muted/50 flex items-center justify-center ring-1 ring-border/20">
              <ImageIcon className="h-8 w-8 text-muted-foreground/50" />
            </div>
          )}
          
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-3 mb-3">
              <Badge variant="secondary" className={`${status.color} text-white font-semibold flex-shrink-0`}>
                <StatusIcon className="h-3.5 w-3.5 mr-1.5" />
                {status.label}
              </Badge>
              <div className="flex gap-1.5">
                {post.platforms.map(platform => {
                  const Icon = platformIconComponents[platform];
                  return (
                    <Icon key={platform} className={`h-4.5 w-4.5 ${platformColors[platform]}`} />
                  );
                })}
              </div>
            </div>
            
            <p className="text-sm font-medium line-clamp-2 mb-3 text-foreground/90">
              {post.content}
            </p>
            
            <div className="flex items-center gap-4 text-xs text-muted-foreground mb-3">
              <span className="font-medium">{post.creatorName}</span>
              {post.scheduledDate && (
                <span className="flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5" />
                  {new Date(post.scheduledDate).toLocaleDateString()}
                </span>
              )}
              {post.eventName && (
                <Badge variant="outline" className="text-xs font-semibold">
                  {post.eventName}
                </Badge>
              )}
            </div>
            
            {showActions && (post.status === 'pending') && (
              <div className="flex gap-2 mt-4">
                <Button 
                  size="sm" 
                  variant="default"
                  className="bg-green-600 hover:bg-green-700 font-semibold"
                  onClick={(e) => {
                    e.stopPropagation();
                    onApprove?.(post.id);
                  }}
                >
                  Approve
                </Button>
                <Button 
                  size="sm" 
                  variant="destructive"
                  onClick={(e) => {
                    e.stopPropagation();
                    onReject?.(post.id);
                  }}
                >
                  Reject
                </Button>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
