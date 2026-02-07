import { useState, useRef, useEffect } from 'react';
import { useDrag, useDrop, DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { Post, PlanningStage } from '../types';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { Calendar, Image as ImageIcon, Search, Lightbulb, Pencil, Clock, CheckCircle, Send } from 'lucide-react';
import { platformIconComponents, platformColors } from './PlatformIcons';

interface KanbanBoardProps {
  posts: Post[];
  onPostClick: (post: Post) => void;
  onPlanningStageChange: (postId: string, newStage: PlanningStage) => void;
  onCreatePost: () => void;
  currentUserId: string;
}

const planningColumns: { 
  stage: PlanningStage; 
  label: string; 
  color: string;
  icon: any;
  description: string;
}[] = [
  { 
    stage: 'idea', 
    label: 'Ideas', 
    color: 'bg-purple-50 dark:bg-purple-900/20 border-purple-200 dark:border-purple-800',
    icon: Lightbulb,
    description: 'Raw ideas & brainstorming'
  },
  { 
    stage: 'in-progress', 
    label: 'In Progress', 
    color: 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800',
    icon: Pencil,
    description: 'Actively working on content'
  },
  { 
    stage: 'ready-to-schedule', 
    label: 'Content Complete', 
    color: 'bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800',
    icon: CheckCircle,
    description: 'Content is finalized'
  },
  { 
    stage: 'ready-for-approval', 
    label: 'Ready for Approval', 
    color: 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800',
    icon: Send,
    description: 'Ready to submit for review'
  },
];


interface DragItem {
  id: string;
  stage: PlanningStage;
}

function KanbanCard({ post, onClick, canDrag }: { post: Post; onClick: () => void; canDrag: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [{ isDragging }, drag] = useDrag({
    type: 'POST',
    item: { id: post.id, stage: post.planningStage || 'idea' } as DragItem,
    canDrag,
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  });

  useEffect(() => {
    if (canDrag && ref.current) {
      drag(ref.current);
    }
  }, [canDrag, drag]);

  const isIdea = post.planningStage === 'idea';
  const hasSchedule = !!post.scheduledDate;

  return (
    <div
      ref={ref}
      className={`cursor-pointer transition-all ${isDragging ? 'opacity-50 scale-95' : 'opacity-100'} ${canDrag ? 'cursor-move' : ''}`}
      onClick={onClick}
    >
      <Card className="hover:shadow-md transition-shadow relative">
        {hasSchedule && (
          <div className="absolute top-2 right-2 z-10">
            <Badge variant="secondary" className="bg-primary text-primary-foreground text-xs px-1.5 py-0.5">
              <Clock className="h-3 w-3" />
            </Badge>
          </div>
        )}
        <CardContent className="p-3 space-y-2">
          {!isIdea && post.images.length > 0 && (
            <div className="w-full h-32 rounded-md overflow-hidden bg-muted">
              <ImageWithFallback 
                src={post.images[0]} 
                alt="Post preview"
                className="w-full h-full object-cover"
              />
            </div>
          )}
          {!isIdea && post.images.length === 0 && (
            <div className="w-full h-32 rounded-md bg-muted flex items-center justify-center">
              <ImageIcon className="h-8 w-8 text-muted-foreground" />
            </div>
          )}
          
          <p className={`text-sm ${isIdea ? 'line-clamp-4' : 'line-clamp-3'} ${isIdea ? 'italic text-muted-foreground' : ''}`}>
            {post.content || 'Untitled idea'}
          </p>
          
          {post.platforms.length > 0 && (
            <div className="flex gap-1">
              {post.platforms.map(platform => {
                const Icon = platformIconComponents[platform];
                return <Icon key={platform} className={`h-4 w-4 ${platformColors[platform]}`} />;
              })}
            </div>
          )}
          
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span className="truncate">{post.creatorName}</span>
            {post.scheduledDate && (
              <span className="flex items-center gap-1 font-medium text-foreground">
                <Calendar className="h-3 w-3" />
                {new Date(post.scheduledDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
              </span>
            )}
          </div>
          
          {post.eventName && (
            <Badge variant="outline" className="text-xs">
              {post.eventName}
            </Badge>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function KanbanColumn({
  stage,
  label,
  color,
  icon: Icon,
  description,
  posts,
  onPostClick,
  onDrop,
  canDrag
}: {
  stage: PlanningStage;
  label: string;
  color: string;
  icon: any;
  description: string;
  posts: Post[];
  onPostClick: (post: Post) => void;
  onDrop: (postId: string, newStage: PlanningStage) => void;
  canDrag: boolean;
}) {
  const columnRef = useRef<HTMLDivElement>(null);
  const [{ isOver, canDrop }, drop] = useDrop({
    accept: 'POST',
    drop: (item: DragItem) => {
      if (item.stage !== stage) {
        onDrop(item.id, stage);
      }
    },
    canDrop: () => canDrag,
    collect: (monitor) => ({
      isOver: monitor.isOver(),
      canDrop: monitor.canDrop(),
    }),
  });

  useEffect(() => {
    if (canDrag && columnRef.current) {
      drop(columnRef.current);
    }
  }, [canDrag, drop]);

  return (
    <div
      ref={columnRef}
      className={`flex flex-col h-full ${color} rounded-lg border-2 transition-all ${
        isOver && canDrop ? 'ring-2 ring-primary shadow-lg scale-[1.02]' : ''
      }`}
    >
      <div className="p-4 border-b border-current/10">
        <div className="flex items-start gap-2 mb-1">
          <Icon className="h-5 w-5 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <div className="flex items-center justify-between mb-1">
              <h3 className="flex items-center gap-2">
                {label}
              </h3>
              <Badge variant="secondary" className="rounded-full">
                {posts.length}
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground">{description}</p>
          </div>
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto p-3 space-y-3 min-h-[300px]">
        {posts.length === 0 ? (
          <div className="flex items-center justify-center h-32 text-sm text-muted-foreground border-2 border-dashed border-muted-foreground/30 rounded-lg">
            {canDrop && isOver ? 'Drop here' : `No ${label.toLowerCase()}`}
          </div>
        ) : (
          posts.map(post => (
            <KanbanCard
              key={post.id}
              post={post}
              onClick={() => onPostClick(post)}
              canDrag={canDrag}
            />
          ))
        )}
      </div>
    </div>
  );
}

function KanbanBoardContent({ posts, onPostClick, onPlanningStageChange, onCreatePost, currentUserId }: KanbanBoardProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [eventFilter, setEventFilter] = useState('all');

  // Only show posts that are in the planning phase (not yet submitted for approval)
  const planningPosts = posts.filter(p => 
    p.status === 'draft' && 
    p.creatorId === currentUserId &&
    p.planningStage !== 'submitted'
  );

  const events = Array.from(new Set(planningPosts.map(p => p.eventName).filter(Boolean)));

  const filteredPosts = planningPosts.filter(post => {
    const matchesSearch = post.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         post.eventName?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesEvent = eventFilter === 'all' || post.eventName === eventFilter;
    
    return matchesSearch && matchesEvent;
  });

  const getPostsByStage = (stage: PlanningStage) => {
    return filteredPosts.filter(p => (p.planningStage || 'idea') === stage);
  };

  const handleDrop = (postId: string, newStage: PlanningStage) => {
    onPlanningStageChange(postId, newStage);
  };

  return (
    <div className="p-6 h-full flex flex-col">
      <div className="mb-6">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h2>Content Planning Board</h2>
            <p className="text-muted-foreground">
              Organize your content ideas from concept to ready for approval
            </p>
          </div>
          <Button onClick={onCreatePost}>
            <Lightbulb className="h-4 w-4 mr-2" />
            New Idea
          </Button>
        </div>

        <div className="flex flex-col md:flex-row gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search ideas and posts..."
              className="pl-10"
            />
          </div>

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
      </div>

      <div className="flex-1 overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 h-full">
          {planningColumns.map(column => (
            <KanbanColumn
              key={column.stage}
              stage={column.stage}
              label={column.label}
              color={column.color}
              icon={column.icon}
              description={column.description}
              posts={getPostsByStage(column.stage)}
              onPostClick={onPostClick}
              onDrop={handleDrop}
              canDrag={true}
            />
          ))}
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="p-4 bg-muted/50 rounded-lg">
          <div className="flex items-start gap-2">
            <Clock className="h-4 w-4 mt-0.5 text-muted-foreground flex-shrink-0" />
            <div className="text-sm text-muted-foreground">
              <strong>Scheduling:</strong> You can schedule a post at any stage by clicking to edit it. Scheduled posts show a clock icon.
            </div>
          </div>
        </div>
        <div className="p-4 bg-muted/50 rounded-lg">
          <div className="flex items-start gap-2">
            <Send className="h-4 w-4 mt-0.5 text-muted-foreground flex-shrink-0" />
            <div className="text-sm text-muted-foreground">
              <strong>Submit for Approval:</strong> When ready, edit your post to assign approvers. It will then move to the approval workflow.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function KanbanBoard(props: KanbanBoardProps) {
  return (
    <DndProvider backend={HTML5Backend}>
      <KanbanBoardContent {...props} />
    </DndProvider>
  );
}
