import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Label } from './ui/label';
import { Checkbox } from './ui/checkbox';
import { Calendar } from './ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Platform, User } from '../types';
import { Calendar as CalendarIcon, Upload, X } from 'lucide-react';
import { platformIconComponents, platformColors } from './PlatformIcons';
import { format } from 'date-fns';

interface PostCreationDialogProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: PostFormData) => void;
  users: User[];
  editData?: PostFormData & { id: string };
}

export interface PostFormData {
  content: string;
  platforms: Platform[];
  scheduledDate?: Date;
  eventName: string;
  assignedApprovers: string[];
  images: string[];
  hashtags: string[];
}

const platformOptions: { value: Platform; label: string }[] = [
  { value: 'instagram', label: 'Instagram' },
  { value: 'facebook', label: 'Facebook' },
  { value: 'twitter', label: 'X (Twitter)' },
  { value: 'linkedin', label: 'LinkedIn' },
];

const suggestedHashtags = [
  'Events', 'Conference', 'Networking', 'Workshop', 'Learning',
  'Community', 'Innovation', 'Technology', 'Business', 'Professional'
];

export function PostCreationDialog({ open, onClose, onSubmit, users, editData }: PostCreationDialogProps) {
  const [content, setContent] = useState(editData?.content || '');
  const [platforms, setPlatforms] = useState<Platform[]>(editData?.platforms || []);
  const [scheduledDate, setScheduledDate] = useState<Date | undefined>(editData?.scheduledDate);
  const [eventName, setEventName] = useState(editData?.eventName || '');
  const [assignedApprovers, setAssignedApprovers] = useState<string[]>(editData?.assignedApprovers || []);
  const [hashtags, setHashtags] = useState<string[]>(editData?.hashtags || []);
  const [hashtagInput, setHashtagInput] = useState('');
  const [images, setImages] = useState<string[]>(editData?.images || []);
  const [time, setTime] = useState(
    editData?.scheduledDate 
      ? format(editData.scheduledDate, 'HH:mm')
      : '12:00'
  );

  const approvers = users.filter(u => u.role === 'approver');

  const handlePlatformToggle = (platform: Platform) => {
    setPlatforms(prev =>
      prev.includes(platform)
        ? prev.filter(p => p !== platform)
        : [...prev, platform]
    );
  };

  const handleApproverToggle = (approverId: string) => {
    setAssignedApprovers(prev =>
      prev.includes(approverId)
        ? prev.filter(id => id !== approverId)
        : [...prev, approverId]
    );
  };

  const handleAddHashtag = (tag: string) => {
    const cleanTag = tag.replace('#', '').trim();
    if (cleanTag && !hashtags.includes(cleanTag)) {
      setHashtags([...hashtags, cleanTag]);
      setHashtagInput('');
    }
  };

  const handleRemoveHashtag = (tag: string) => {
    setHashtags(hashtags.filter(t => t !== tag));
  };

  const handleSubmit = () => {
    let finalDate = scheduledDate;
    if (scheduledDate && time) {
      const [hours, minutes] = time.split(':').map(Number);
      finalDate = new Date(scheduledDate);
      finalDate.setHours(hours, minutes);
    }

    onSubmit({
      content,
      platforms,
      scheduledDate: finalDate,
      eventName,
      assignedApprovers,
      images,
      hashtags,
    });

    // Reset form
    setContent('');
    setPlatforms([]);
    setScheduledDate(undefined);
    setEventName('');
    setAssignedApprovers([]);
    setHashtags([]);
    setImages([]);
    setTime('12:00');
  };

  const isValid = content.trim() && platforms.length > 0;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{editData ? 'Edit Post' : 'Create New Post'}</DialogTitle>
          <DialogDescription>
            Create engaging social media content for your events
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div className="space-y-2">
            <Label>Post Content *</Label>
            <Textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write your post content here..."
              className="min-h-[150px]"
            />
            <p className="text-xs text-muted-foreground">
              {content.length} characters
            </p>
          </div>

          <div className="space-y-2">
            <Label>Platforms *</Label>
            <div className="grid grid-cols-2 gap-3">
              {platformOptions.map(platform => (
                <div
                  key={platform.value}
                  className={`flex items-center gap-2 p-3 border rounded-lg cursor-pointer transition-colors ${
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
                  {(() => { const Icon = platformIconComponents[platform.value]; return <Icon className={`h-5 w-5 ${platformColors[platform.value]}`} />; })()}
                  <span>{platform.label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Schedule Date & Time</Label>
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
              <Label>Time</Label>
              <Input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Event Name</Label>
            <Input
              value={eventName}
              onChange={(e) => setEventName(e.target.value)}
              placeholder="e.g., Tech Summit 2025"
            />
          </div>

          <div className="space-y-2">
            <Label>Assign Approvers</Label>
            <div className="space-y-2">
              {approvers.map(approver => (
                <div key={approver.id} className="flex items-center gap-2">
                  <Checkbox
                    checked={assignedApprovers.includes(approver.id)}
                    onCheckedChange={() => handleApproverToggle(approver.id)}
                  />
                  <span className="text-sm">{approver.name} ({approver.email})</span>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label>Hashtags</Label>
            <div className="flex gap-2">
              <Input
                value={hashtagInput}
                onChange={(e) => setHashtagInput(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddHashtag(hashtagInput);
                  }
                }}
                placeholder="Add hashtag and press Enter"
              />
              <Button
                type="button"
                variant="outline"
                onClick={() => handleAddHashtag(hashtagInput)}
              >
                Add
              </Button>
            </div>
            
            {hashtags.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {hashtags.map(tag => (
                  <div
                    key={tag}
                    className="bg-primary/10 text-primary px-2 py-1 rounded-md text-sm flex items-center gap-1"
                  >
                    #{tag}
                    <button
                      onClick={() => handleRemoveHashtag(tag)}
                      className="hover:text-destructive"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-2">
              <p className="text-xs text-muted-foreground mb-2">Suggested:</p>
              <div className="flex flex-wrap gap-2">
                {suggestedHashtags
                  .filter(tag => !hashtags.includes(tag))
                  .map(tag => (
                    <button
                      key={tag}
                      onClick={() => handleAddHashtag(tag)}
                      className="text-xs px-2 py-1 border rounded-md hover:bg-accent transition-colors"
                    >
                      #{tag}
                    </button>
                  ))}
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Images (URLs)</Label>
            <p className="text-xs text-muted-foreground">
              Note: In a production app, you would upload images. For this demo, please paste image URLs.
            </p>
            {images.map((img, idx) => (
              <div key={idx} className="flex gap-2">
                <Input
                  value={img}
                  onChange={(e) => {
                    const newImages = [...images];
                    newImages[idx] = e.target.value;
                    setImages(newImages);
                  }}
                  placeholder="https://example.com/image.jpg"
                />
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setImages(images.filter((_, i) => i !== idx))}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ))}
            <Button
              type="button"
              variant="outline"
              onClick={() => setImages([...images, ''])}
              className="w-full"
            >
              <Upload className="h-4 w-4 mr-2" />
              Add Image URL
            </Button>
          </div>
        </div>

        <div className="flex gap-3 justify-end">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={!isValid}>
            {editData ? 'Update Post' : 'Create Post'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
