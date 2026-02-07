import { useState } from 'react';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { Post, Platform } from '../../types';
import { Card, CardContent } from '../ui/card';
import { CalendarHeader } from './CalendarHeader';
import { MonthView } from './MonthView';
import { WeekView } from './WeekView';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';

interface EnhancedCalendarProps {
  posts: Post[];
  onPostClick: (post: Post) => void;
  onDateChange: (postId: string, newDate: Date) => void;
  onCreatePost: (initialDate?: Date) => void;
  userRole: string;
}

export function EnhancedCalendar({
  posts,
  onPostClick,
  onDateChange,
  onCreatePost,
  userRole,
}: EnhancedCalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [view, setView] = useState<'month' | 'week'>('month');
  const [platformFilter, setPlatformFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const handlePrevious = () => {
    const newDate = new Date(currentDate);
    if (view === 'month') {
      newDate.setMonth(newDate.getMonth() - 1);
    } else {
      newDate.setDate(newDate.getDate() - 7);
    }
    setCurrentDate(newDate);
  };

  const handleNext = () => {
    const newDate = new Date(currentDate);
    if (view === 'month') {
      newDate.setMonth(newDate.getMonth() + 1);
    } else {
      newDate.setDate(newDate.getDate() + 7);
    }
    setCurrentDate(newDate);
  };

  const handleToday = () => {
    setCurrentDate(new Date());
  };

  const handleDateDrop = (postId: string, newDate: Date) => {
    onDateChange(postId, newDate);
  };

  const handleCreatePost = (date: Date) => {
    onCreatePost(date);
  };

  // Filter posts
  const filteredPosts = posts.filter(post => {
    const matchesPlatform =
      platformFilter === 'all' ||
      post.platforms.includes(platformFilter as Platform);

    const matchesStatus =
      statusFilter === 'all' || post.status === statusFilter;

    return matchesPlatform && matchesStatus;
  });

  return (
    <DndProvider backend={HTML5Backend}>
      <div className="p-6 space-y-4">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h2>Content Calendar</h2>
            <p className="text-muted-foreground">
              Schedule and manage your social media posts
            </p>
          </div>

          <div className="flex gap-2">
            <Select value={platformFilter} onValueChange={setPlatformFilter}>
              <SelectTrigger className="w-[140px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Platforms</SelectItem>
                <SelectItem value="instagram">Instagram</SelectItem>
                <SelectItem value="facebook">Facebook</SelectItem>
                <SelectItem value="twitter">Twitter</SelectItem>
                <SelectItem value="linkedin">LinkedIn</SelectItem>
              </SelectContent>
            </Select>

            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[140px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="draft">Draft</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
                <SelectItem value="published">Published</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <Card>
          <CardContent className="pt-6">
            <CalendarHeader
              currentDate={currentDate}
              view={view}
              onViewChange={setView}
              onPrevious={handlePrevious}
              onNext={handleNext}
              onToday={handleToday}
            />

            {view === 'month' ? (
              <MonthView
                currentDate={currentDate}
                posts={filteredPosts}
                onPostClick={onPostClick}
                onDateDrop={handleDateDrop}
                onCreatePost={handleCreatePost}
              />
            ) : (
              <WeekView
                currentDate={currentDate}
                posts={filteredPosts}
                onPostClick={onPostClick}
                onDateDrop={handleDateDrop}
                onCreatePost={handleCreatePost}
              />
            )}

            {/* Legend */}
            <div className="mt-6 flex flex-wrap gap-4 text-sm border-t pt-4">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border-l-4 border-l-gray-500 bg-gray-100 rounded-sm" />
                <span>Draft</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border-l-4 border-l-yellow-500 bg-yellow-50 rounded-sm" />
                <span>Pending</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border-l-4 border-l-green-500 bg-green-50 rounded-sm" />
                <span>Approved</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border-l-4 border-l-red-500 bg-red-50 rounded-sm" />
                <span>Rejected</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border-l-4 border-l-blue-500 bg-blue-50 rounded-sm" />
                <span>Published</span>
              </div>
              <div className="ml-auto text-muted-foreground text-xs">
                Drag and drop posts to reschedule
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </DndProvider>
  );
}
