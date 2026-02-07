import { Post } from '../../types';
import { DayCell } from './DayCell';

interface MonthViewProps {
  currentDate: Date;
  posts: Post[];
  onPostClick: (post: Post) => void;
  onDateDrop: (postId: string, newDate: Date) => void;
  onCreatePost: (date: Date) => void;
}

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function MonthView({
  currentDate,
  posts,
  onPostClick,
  onDateDrop,
  onCreatePost,
}: MonthViewProps) {
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDayOfMonth = new Date(year, month, 1);
  const lastDayOfMonth = new Date(year, month + 1, 0);
  const startingDayOfWeek = firstDayOfMonth.getDay();
  const daysInMonth = lastDayOfMonth.getDate();

  // Get days from previous month to fill the first week
  const daysFromPrevMonth = startingDayOfWeek;
  const prevMonthLastDay = new Date(year, month, 0).getDate();

  // Calculate total cells needed (always show 6 weeks)
  const totalCells = 42;

  const today = new Date();
  const isToday = (date: Date) =>
    date.getDate() === today.getDate() &&
    date.getMonth() === today.getMonth() &&
    date.getFullYear() === today.getFullYear();

  const getPostsForDate = (date: Date) => {
    return posts.filter(post => {
      if (!post.scheduledDate) return false;
      const postDate = new Date(post.scheduledDate);
      return (
        postDate.getDate() === date.getDate() &&
        postDate.getMonth() === date.getMonth() &&
        postDate.getFullYear() === date.getFullYear()
      );
    });
  };

  const renderCells = () => {
    const cells = [];

    // Previous month days
    for (let i = daysFromPrevMonth - 1; i >= 0; i--) {
      const day = prevMonthLastDay - i;
      const date = new Date(year, month - 1, day);
      cells.push(
        <DayCell
          key={`prev-${day}`}
          date={date}
          posts={getPostsForDate(date)}
          isToday={false}
          isCurrentMonth={false}
          onPostClick={onPostClick}
          onDateDrop={onDateDrop}
          onCreatePost={onCreatePost}
        />
      );
    }

    // Current month days
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month, day);
      cells.push(
        <DayCell
          key={`curr-${day}`}
          date={date}
          posts={getPostsForDate(date)}
          isToday={isToday(date)}
          isCurrentMonth={true}
          onPostClick={onPostClick}
          onDateDrop={onDateDrop}
          onCreatePost={onCreatePost}
        />
      );
    }

    // Next month days
    const remainingCells = totalCells - cells.length;
    for (let day = 1; day <= remainingCells; day++) {
      const date = new Date(year, month + 1, day);
      cells.push(
        <DayCell
          key={`next-${day}`}
          date={date}
          posts={getPostsForDate(date)}
          isToday={false}
          isCurrentMonth={false}
          onPostClick={onPostClick}
          onDateDrop={onDateDrop}
          onCreatePost={onCreatePost}
        />
      );
    }

    return cells;
  };

  return (
    <div>
      {/* Header */}
      <div className="grid grid-cols-7 gap-2 mb-2">
        {DAYS.map(day => (
          <div
            key={day}
            className="text-center py-2 text-sm font-medium text-muted-foreground"
          >
            {day}
          </div>
        ))}
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-2">
        {renderCells()}
      </div>
    </div>
  );
}
