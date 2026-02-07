import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { Label } from '../ui/label';
import { Checkbox } from '../ui/checkbox';
import { Calendar } from '../ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';
import { Platform, User } from '../../types';
import { Calendar as CalendarIcon, Save } from 'lucide-react';
import { platformIconComponents, platformColors } from '../PlatformIcons';
import { format } from 'date-fns';

interface SaveToPostDialogProps {
  open: boolean;
  onClose: () => void;
  onSave: (data: {
    content: string;
    platforms: Platform[];
    scheduledDate?: Date;
    eventName?: string;
    hashtags: string[];
  }) => void;
  initialContent: string;
  initialHashtags?: string[];
}

const platformOptions: { value: Platform; label: string }[] = [
  { value: 'instagram', label: 'Instagram' },
  { value: 'facebook', label: 'Facebook' },
  { value: 'twitter', label: 'X (Twitter)' },
  { value: 'linkedin', label: 'LinkedIn' },
];

export function SaveToPostDialog({
  open,
  onClose,
  onSave,
  initialContent,
  initialHashtags = [],
}: SaveToPostDialogProps) {
  const [content, setContent] = useState(initialContent);
  const [platforms, setPlatforms] = useState<Platform[]>(['instagram']);
  const [scheduledDate, setScheduledDate] = useState<Date | undefined>();
  const [eventName, setEventName] = useState('');
  const [hashtags, setHashtags] = useState<string[]>(initialHashtags);

  const handlePlatformToggle = (platform: Platform) => {
    setPlatforms(prev =>
      prev.includes(platform)
        ? prev.filter(p => p !== platform)
        : [...prev, platform]
    );
  };

  const handleSave = () => {
    onSave({
      content,
      platforms,
      scheduledDate,
      eventName: eventName || undefined,
      hashtags,
    });
    onClose();
    // Reset form
    setContent('');
    setPlatforms(['instagram']);
    setScheduledDate(undefined);
    setEventName('');
    setHashtags([]);
  };

  const isValid = content.trim() && platforms.length > 0;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Save className="h-5 w-5" />
            Save as Post Draft
          </DialogTitle>
          <DialogDescription>
            Save this brainstorm idea as a new post draft
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>Post Content</Label>
            <Textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Post content..."
              className="min-h-[100px]"
            />
          </div>

          <div className="space-y-2">
            <Label>Platforms</Label>
            <div className="grid grid-cols-2 gap-2">
              {platformOptions.map(platform => (
                <div
                  key={platform.value}
                  className={`flex items-center gap-2 p-2 border rounded cursor-pointer transition-colors ${
                    platforms.includes(platform.value)
                      ? 'border-primary bg-primary/5'
                      : 'border-border hover:border-primary/50'
                  }`}
                  onClick={() => handlePlatformToggle(platform.value)}
                >
                  <Checkbox
                    checked={platforms.includes(platform.value)}
                    onCheckedChange={() => handlePlatformToggle(platform.value)}
                  />
                  {(() => { const Icon = platformIconComponents[platform.value]; return <Icon className={`h-4 w-4 ${platformColors[platform.value]}`} />; })()}
                  <span className="text-sm">{platform.label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label>Schedule Date (Optional)</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className="w-full justify-start">
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {scheduledDate ? format(scheduledDate, 'PPP') : 'Pick a date'}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0">
                <Calendar
                  mode="single"
                  selected={scheduledDate}
                  onSelect={setScheduledDate}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>

          <div className="space-y-2">
            <Label>Event Name (Optional)</Label>
            <Input
              value={eventName}
              onChange={(e) => setEventName(e.target.value)}
              placeholder="e.g., Product Launch"
            />
          </div>

          {hashtags.length > 0 && (
            <div className="space-y-2">
              <Label>Hashtags</Label>
              <div className="flex flex-wrap gap-2">
                {hashtags.map(tag => (
                  <span
                    key={tag}
                    className="bg-primary/10 text-primary px-2 py-1 rounded-md text-sm"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={!isValid}>
            <Save className="h-4 w-4 mr-2" />
            Save as Draft
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
