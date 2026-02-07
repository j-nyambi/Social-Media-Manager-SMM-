import { useRef, useEffect } from 'react';
import { Post } from '../../types';
import { useDrop } from 'react-dnd';
import { CalendarEvent } from './CalendarEvent';
import { cn } from '../ui/utils';
import { Plus } from 'lucide-react';

interface WeekViewProps {
  currentDate: Date;
  posts: Post[];
  onPostClick: (post: Post) => void;
  onDateDrop: (postId: string, newDate: Date) => void;
  onCreatePost: (date: Date) => void;
}

const HOURS = Array.from({ length: 24 }, (_, i) => i);
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

interface TimeSlotProps {
  date: Date;
  hour: number;
  posts: Post[];
  onPostClick: (post: Post) => void;
  onDateDrop: (postId: string, newDate: Date) => void;
  onCreatePost: (date: Date) => void;
}

function TimeSlot({ date, hour, posts, onPostClick, onDateDrop, onCreatePost }: TimeSlotProps) {
  const slotRef = useRef<HTMLDivElement>(null);
  const [{ isOver }, drop] = useDrop(() => ({
    accept: 'POST',
    drop: (item: { id: string; post: Post }) => {
      const newDate = new Date(date);
      newDate.setHours(hour, 0, 0, 0);
      onDateDrop(item.id, newDate);
    },
    collect: (monitor) => ({
      isOver: monitor.isOver(),
    }),
  }), [date, hour, onDateDrop]);

  useEffect(() => {
    if (slotRef.current) {
      drop(slotRef.current);
    }
  }, [drop]);

  const handleCreateClick = () => {
    const newDate = new Date(date);
    newDate.setHours(hour, 0, 0, 0);
    onCreatePost(newDate);
  };

  return (
    <div
      ref={slotRef}
      className={cn(
        'min-h-[60px] border-t border-border p-1 group relative',
        isOver && 'bg-primary/10'
      )}
    >
      {posts.map(post => (
        <CalendarEvent
          key={post.id}
          post={post}
          onClick={() => onPostClick(post)}
          compact
        />
      ))}
      {posts.length === 0 && (
        <button
          onClick={handleCreateClick}
          className="absolute inset-0 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity bg-muted/30"
        >
          <Plus className="h-4 w-4 text-muted-foreground" />
        </button>
      )}
    </div>
  );
}

export function WeekView({
  currentDate,
  posts,
  onPostClick,
  onDateDrop,
  onCreatePost,
}: WeekViewProps) {
  // Get the start of the week (Sunday)
  const startOfWeek = new Date(currentDate);
  const day = currentDate.getDay();
  startOfWeek.setDate(currentDate.getDate() - day);

  const weekDates = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(startOfWeek);
    date.setDate(startOfWeek.getDate() + i);
    return date;
  });

  const today = new Date();
  const isToday = (date: Date) =>
    date.getDate() === today.getDate() &&
    date.getMonth() === today.getMonth() &&
    date.getFullYear() === today.getFullYear();

  const getPostsForDateAndHour = (date: Date, hour: number) => {
    return posts.filter(post => {
      if (!post.scheduledDate) return false;
      const postDate = new Date(post.scheduledDate);
      return (
        postDate.getDate() === date.getDate() &&
        postDate.getMonth() === date.getMonth() &&
        postDate.getFullYear() === date.getFullYear() &&
        postDate.getHours() === hour
      );
    });
  };

  const formatHour = (hour: number) => {
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour} ${ampm}`;
  };

  return (
    <div className="overflow-auto">
      <div className="min-w-[800px]">
        {/* Header */}
        <div className="grid grid-cols-8 border-b border-border sticky top-0 bg-background z-10">
          <div className="p-2 text-center text-sm text-muted-foreground">
            Time
          </div>
          {weekDates.map((date, idx) => (
            <div
              key={idx}
              className={cn(
                'p-2 text-center border-l border-border',
                isToday(date) && 'bg-primary/5'
              )}
            >
              <div className="text-sm text-muted-foreground">{DAYS[idx]}</div>
              <div
                className={cn(
                  'text-lg font-semibold',
                  isToday(date) && 'text-primary'
                )}
              >
                {date.getDate()}
              </div>
            </div>
          ))}
        </div>

        {/* Time Grid */}
        <div className="grid grid-cols-8">
          {/* Time Labels */}
          <div>
            {HOURS.map(hour => (
              <div
                key={hour}
                className="h-[60px] pr-2 text-right text-xs text-muted-foreground flex items-start justify-end pt-1"
              >
                {formatHour(hour)}
              </div>
            ))}
          </div>

          {/* Day Columns */}
          {weekDates.map((date, dayIdx) => (
            <div key={dayIdx} className="border-l border-border">
              {HOURS.map(hour => (
                <TimeSlot
                  key={hour}
                  date={date}
                  hour={hour}
                  posts={getPostsForDateAndHour(date, hour)}
                  onPostClick={onPostClick}
                  onDateDrop={onDateDrop}
                  onCreatePost={onCreatePost}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
