import { useRef, useEffect } from 'react';
import { Post } from '../../types';
import { useDrag } from 'react-dnd';
import { cn } from '../ui/utils';
import { platformIconComponents, platformColors } from '../PlatformIcons';

interface CalendarEventProps {
  post: Post;
  onClick: () => void;
  compact?: boolean;
}

const statusColors = {
  draft: 'bg-gray-100 border-l-gray-500 text-gray-700 hover:bg-gray-200',
  pending: 'bg-yellow-50 border-l-yellow-500 text-yellow-800 hover:bg-yellow-100',
  approved: 'bg-green-50 border-l-green-500 text-green-800 hover:bg-green-100',
  rejected: 'bg-red-50 border-l-red-500 text-red-800 hover:bg-red-100',
  published: 'bg-blue-50 border-l-blue-500 text-blue-800 hover:bg-blue-100',
};


export function CalendarEvent({ post, onClick, compact = false }: CalendarEventProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [{ isDragging }, drag] = useDrag(() => ({
    type: 'POST',
    item: { id: post.id, post },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  }), [post]);

  useEffect(() => {
    if (ref.current) {
      drag(ref.current);
    }
  }, [drag]);

  const time = post.scheduledDate
    ? new Date(post.scheduledDate).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      })
    : '';

  return (
    <div
      ref={ref}
      className={cn(
        'border-l-4 rounded px-2 py-1 cursor-pointer transition-all',
        statusColors[post.status],
        isDragging && 'opacity-50 shadow-lg',
        compact ? 'text-xs' : 'text-sm'
      )}
      onClick={onClick}
      title={post.content}
    >
      {compact ? (
        <div className="flex items-center gap-1">
          <span className="truncate flex-1">{post.content.substring(0, 20)}...</span>
          {post.platforms.slice(0, 2).map(p => {
            const Icon = platformIconComponents[p];
            return <Icon key={p} className={`h-3 w-3 ${platformColors[p]}`} />;
          })}
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between mb-1">
            <span className="font-medium">{time}</span>
            <div className="flex gap-0.5">
              {post.platforms.map(p => {
                const Icon = platformIconComponents[p];
                return <Icon key={p} className={`h-3.5 w-3.5 ${platformColors[p]}`} />;
              })}
            </div>
          </div>
          <p className="truncate">{post.content.substring(0, 40)}...</p>
          {post.eventName && (
            <p className="text-xs opacity-75 truncate">{post.eventName}</p>
          )}
        </>
      )}
    </div>
  );
}
