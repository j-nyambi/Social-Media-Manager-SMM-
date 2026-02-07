import { useRef, useEffect } from 'react';
import { Post } from '../../types';
import { useDrop } from 'react-dnd';
import { CalendarEvent } from './CalendarEvent';
import { cn } from '../ui/utils';
import { Plus } from 'lucide-react';

interface DayCellProps {
  date: Date;
  posts: Post[];
  isToday: boolean;
  isCurrentMonth: boolean;
  onPostClick: (post: Post) => void;
  onDateDrop: (postId: string, newDate: Date) => void;
  onCreatePost: (date: Date) => void;
}

export function DayCell({
  date,
  posts,
  isToday,
  isCurrentMonth,
  onPostClick,
  onDateDrop,
  onCreatePost,
}: DayCellProps) {
  const cellRef = useRef<HTMLDivElement>(null);
  const [{ isOver, canDrop }, drop] = useDrop(() => ({
    accept: 'POST',
    drop: (item: { id: string; post: Post }) => {
      // Create a new date with the same time as the original post
      const originalDate = item.post.scheduledDate
        ? new Date(item.post.scheduledDate)
        : new Date();

      const newDate = new Date(date);
      newDate.setHours(originalDate.getHours(), originalDate.getMinutes());

      onDateDrop(item.id, newDate);
    },
    collect: (monitor) => ({
      isOver: monitor.isOver(),
      canDrop: monitor.canDrop(),
    }),
  }), [date, onDateDrop]);

  useEffect(() => {
    if (cellRef.current) {
      drop(cellRef.current);
    }
  }, [drop]);

  const sortedPosts = [...posts].sort((a, b) => {
    if (!a.scheduledDate || !b.scheduledDate) return 0;
    return new Date(a.scheduledDate).getTime() - new Date(b.scheduledDate).getTime();
  });

  return (
    <div
      ref={cellRef}
      className={cn(
        'min-h-[120px] p-2 border rounded-lg transition-colors group',
        isToday && 'border-primary bg-primary/5',
        !isCurrentMonth && 'bg-muted/30 opacity-60',
        isOver && canDrop && 'bg-primary/10 border-primary border-2',
        !isToday && isCurrentMonth && 'border-border hover:border-primary/30'
      )}
    >
      <div className="flex items-center justify-between mb-2">
        <span
          className={cn(
            'text-sm',
            isToday && 'font-semibold text-primary bg-primary/10 w-6 h-6 rounded-full flex items-center justify-center',
            !isCurrentMonth && 'text-muted-foreground'
          )}
        >
          {date.getDate()}
        </span>
        <button
          onClick={() => onCreatePost(date)}
          className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-muted rounded"
          title="Create post for this day"
        >
          <Plus className="h-3 w-3 text-muted-foreground" />
        </button>
      </div>

      <div className="space-y-1">
        {sortedPosts.slice(0, 3).map(post => (
          <CalendarEvent
            key={post.id}
            post={post}
            onClick={() => onPostClick(post)}
            compact
          />
        ))}
        {sortedPosts.length > 3 && (
          <button
            className="text-xs text-muted-foreground hover:text-foreground text-center w-full"
            onClick={() => {
              // Could open a modal showing all posts for this day
              if (sortedPosts[3]) onPostClick(sortedPosts[3]);
            }}
          >
            +{sortedPosts.length - 3} more
          </button>
        )}
      </div>
    </div>
  );
}
