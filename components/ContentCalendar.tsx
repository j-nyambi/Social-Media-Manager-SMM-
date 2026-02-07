import { useState } from 'react';
import { Post } from '../types';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from 'lucide-react';
import { platformIconComponents, platformColors } from './PlatformIcons';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';

interface ContentCalendarProps {
  posts: Post[];
  onPostClick: (post: Post) => void;
  onDateChange?: (postId: string, newDate: Date) => void;
  userRole: string;
}

const statusColors = {
  draft: 'border-l-4 border-l-gray-500 bg-gray-50',
  pending: 'border-l-4 border-l-yellow-500 bg-yellow-50',
  approved: 'border-l-4 border-l-green-500 bg-green-50',
  rejected: 'border-l-4 border-l-red-500 bg-red-50',
  published: 'border-l-4 border-l-blue-500 bg-blue-50',
};


export function ContentCalendar({ posts, onPostClick, userRole }: ContentCalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [view, setView] = useState<'month' | 'week'>('month');
  const [platformFilter, setPlatformFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();
    
    return { daysInMonth, startingDayOfWeek, year, month };
  };

  const { daysInMonth, startingDayOfWeek, year, month } = getDaysInMonth(currentDate);

  const previousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1));
  };

  const getPostsForDay = (day: number) => {
    return posts.filter(post => {
      if (!post.scheduledDate) return false;
      
      const postDate = new Date(post.scheduledDate);
      const matchesDate = postDate.getDate() === day && 
                         postDate.getMonth() === month && 
                         postDate.getFullYear() === year;
      
      const matchesPlatform = platformFilter === 'all' || 
                             post.platforms.includes(platformFilter as any);
      
      const matchesStatus = statusFilter === 'all' || post.status === statusFilter;
      
      return matchesDate && matchesPlatform && matchesStatus;
    });
  };

  const monthName = currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div className="p-6 space-y-4">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2>Content Calendar</h2>
          <p className="text-muted-foreground">Schedule and manage your social media posts</p>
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
              <SelectItem value="published">Published</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <CalendarIcon className="h-5 w-5" />
              {monthName}
            </CardTitle>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={previousMonth}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="sm" onClick={() => setCurrentDate(new Date())}>
                Today
              </Button>
              <Button variant="outline" size="sm" onClick={nextMonth}>
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-7 gap-2">
            {days.map(day => (
              <div key={day} className="text-center p-2 text-sm text-muted-foreground">
                {day}
              </div>
            ))}
            
            {Array.from({ length: startingDayOfWeek }).map((_, idx) => (
              <div key={`empty-${idx}`} className="min-h-[120px] p-2 bg-muted/30 rounded-lg" />
            ))}
            
            {Array.from({ length: daysInMonth }).map((_, idx) => {
              const day = idx + 1;
              const dayPosts = getPostsForDay(day);
              const isToday = new Date().getDate() === day && 
                             new Date().getMonth() === month && 
                             new Date().getFullYear() === year;
              
              return (
                <div
                  key={day}
                  className={`min-h-[120px] p-2 border rounded-lg ${
                    isToday ? 'border-primary bg-primary/5' : 'border-border'
                  }`}
                >
                  <div className={`text-sm mb-2 ${isToday ? 'font-semibold text-primary' : 'text-muted-foreground'}`}>
                    {day}
                  </div>
                  
                  <div className="space-y-1">
                    {dayPosts.slice(0, 3).map(post => (
                      <div
                        key={post.id}
                        className={`text-xs p-1.5 rounded cursor-pointer hover:opacity-80 transition-opacity ${statusColors[post.status]}`}
                        onClick={() => onPostClick(post)}
                      >
                        <div className="flex items-center justify-between mb-0.5">
                          <span className="truncate flex-1">
                            {post.content.substring(0, 30)}...
                          </span>
                        </div>
                        <div className="flex gap-0.5">
                          {post.platforms.map(p => {
                            const Icon = platformIconComponents[p];
                            return <Icon key={p} className={`h-3 w-3 ${platformColors[p]}`} />;
                          })}
                        </div>
                      </div>
                    ))}
                    {dayPosts.length > 3 && (
                      <div className="text-xs text-muted-foreground text-center">
                        +{dayPosts.length - 3} more
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-6 flex flex-wrap gap-4 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 border-l-4 border-l-gray-500 bg-gray-50" />
              <span>Draft</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 border-l-4 border-l-yellow-500 bg-yellow-50" />
              <span>Pending</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 border-l-4 border-l-green-500 bg-green-50" />
              <span>Approved</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 border-l-4 border-l-red-500 bg-red-50" />
              <span>Rejected</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 border-l-4 border-l-blue-500 bg-blue-50" />
              <span>Published</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
