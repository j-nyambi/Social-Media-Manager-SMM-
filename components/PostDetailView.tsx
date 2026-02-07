import { Post, Comment, UserRole } from '../types';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import { CommentsSection } from './CommentsSection';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { 
  Calendar, 
  CheckCircle, 
  XCircle, 
  Clock, 
  User, 
  Edit, 
  Trash2,
  ArrowLeft,
  AlertCircle
} from 'lucide-react';
import { platformIconComponents, platformColors, platformLabels } from './PlatformIcons';

interface PostDetailViewProps {
  post: Post;
  comments: Comment[];
  currentUser: { id: string; name: string; role: UserRole };
  onClose: () => void;
  onApprove?: (postId: string) => void;
  onReject?: (postId: string, comment: string) => void;
  onEdit?: (postId: string) => void;
  onDelete?: (postId: string) => void;
  onAddComment: (content: string, parentId?: string) => void;
}

const statusConfig = {
  draft: { color: 'bg-gray-500', label: 'Draft', icon: Clock },
  pending: { color: 'bg-yellow-500', label: 'Pending Approval', icon: Clock },
  approved: { color: 'bg-green-500', label: 'Approved', icon: CheckCircle },
  rejected: { color: 'bg-red-500', label: 'Rejected', icon: XCircle },
  published: { color: 'bg-blue-500', label: 'Published', icon: CheckCircle },
};


export function PostDetailView({
  post,
  comments,
  currentUser,
  onClose,
  onApprove,
  onReject,
  onEdit,
  onDelete,
  onAddComment,
}: PostDetailViewProps) {
  const status = statusConfig[post.status];
  const StatusIcon = status.icon;
  const canApprove = currentUser.role === 'approver' && post.assignedApprovers.includes(currentUser.id);
  const canEdit = currentUser.role === 'admin' || (currentUser.role === 'creator' && post.creatorId === currentUser.id);

  return (
    <div className="h-full overflow-y-auto p-6">
      <Button variant="ghost" onClick={onClose} className="mb-4">
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back
      </Button>

      <div className="max-w-4xl mx-auto space-y-6">
        <Card>
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="space-y-2">
                <Badge variant="secondary" className={`${status.color} text-white`}>
                  <StatusIcon className="h-3 w-3 mr-1" />
                  {status.label}
                </Badge>
                <CardTitle>Post Details</CardTitle>
              </div>
              {canEdit && (
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => onEdit?.(post.id)}>
                    <Edit className="h-4 w-4 mr-2" />
                    Edit
                  </Button>
                  {currentUser.role === 'admin' && (
                    <Button variant="destructive" size="sm" onClick={() => onDelete?.(post.id)}>
                      <Trash2 className="h-4 w-4 mr-2" />
                      Delete
                    </Button>
                  )}
                </div>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {post.images.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {post.images.map((img, idx) => (
                  <div key={idx} className="rounded-lg overflow-hidden bg-muted">
                    <ImageWithFallback 
                      src={img} 
                      alt={`Post image ${idx + 1}`}
                      className="w-full h-64 object-cover"
                    />
                  </div>
                ))}
              </div>
            )}

            <div>
              <h3 className="mb-2">Content</h3>
              <p className="whitespace-pre-wrap">{post.content}</p>
            </div>

            <Separator />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h4 className="mb-2 flex items-center gap-2 text-muted-foreground">
                  <User className="h-4 w-4" />
                  Creator
                </h4>
                <p>{post.creatorName}</p>
              </div>

              {post.eventName && (
                <div>
                  <h4 className="mb-2 flex items-center gap-2 text-muted-foreground">
                    <Calendar className="h-4 w-4" />
                    Event
                  </h4>
                  <p>{post.eventName}</p>
                </div>
              )}

              <div>
                <h4 className="mb-2 text-muted-foreground">Platforms</h4>
                <div className="flex flex-wrap gap-2">
                  {post.platforms.map(platform => {
                    const Icon = platformIconComponents[platform];
                    return (
                      <Badge key={platform} variant="outline" className="flex items-center gap-1.5">
                        <Icon className={`h-3.5 w-3.5 ${platformColors[platform]}`} />
                        {platformLabels[platform]}
                      </Badge>
                    );
                  })}
                </div>
              </div>

              <div>
                <h4 className="mb-2 text-muted-foreground">Hashtags</h4>
                <div className="flex flex-wrap gap-2">
                  {post.hashtags.map(tag => (
                    <Badge key={tag} variant="secondary">
                      #{tag}
                    </Badge>
                  ))}
                </div>
              </div>

              {post.scheduledDate && (
                <div>
                  <h4 className="mb-2 flex items-center gap-2 text-muted-foreground">
                    <Calendar className="h-4 w-4" />
                    Scheduled Date
                  </h4>
                  <p>{new Date(post.scheduledDate).toLocaleString()}</p>
                </div>
              )}

              {post.publishedDate && (
                <div>
                  <h4 className="mb-2 text-muted-foreground">Published Date</h4>
                  <p>{new Date(post.publishedDate).toLocaleString()}</p>
                </div>
              )}
            </div>

            {post.approvalHistory.length > 0 && (
              <>
                <Separator />
                <div>
                  <h3 className="mb-3">Approval History</h3>
                  <div className="space-y-2">
                    {post.approvalHistory.map((entry, idx) => (
                      <div key={idx} className="flex items-start gap-3 p-3 bg-muted rounded-lg">
                        <div className="flex-shrink-0">
                          {entry.action === 'approved' ? (
                            <CheckCircle className="h-5 w-5 text-green-600" />
                          ) : entry.action === 'rejected' ? (
                            <XCircle className="h-5 w-5 text-red-600" />
                          ) : (
                            <AlertCircle className="h-5 w-5 text-yellow-600" />
                          )}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <span className="capitalize">{entry.action.replace('_', ' ')}</span>
                            <span className="text-sm text-muted-foreground">by {entry.userName}</span>
                          </div>
                          <p className="text-xs text-muted-foreground">
                            {new Date(entry.timestamp).toLocaleString()}
                          </p>
                          {entry.comment && (
                            <p className="text-sm mt-1">{entry.comment}</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}

            {canApprove && post.status === 'pending' && (
              <>
                <Separator />
                <div className="flex gap-3">
                  <Button 
                    className="flex-1 bg-green-600 hover:bg-green-700"
                    onClick={() => onApprove?.(post.id)}
                  >
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Approve Post
                  </Button>
                  <Button 
                    variant="destructive"
                    className="flex-1"
                    onClick={() => onReject?.(post.id, '')}
                  >
                    <XCircle className="h-4 w-4 mr-2" />
                    Reject Post
                  </Button>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Comments & Feedback</CardTitle>
          </CardHeader>
          <CardContent>
            <CommentsSection
              comments={comments}
              currentUser={currentUser}
              onAddComment={onAddComment}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
