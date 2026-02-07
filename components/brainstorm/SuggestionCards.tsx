import { GeminiSuggestions } from '../../lib/gemini';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import {
  MessageSquare,
  Hash,
  Image,
  Reply,
  Copy,
  Check,
  Save,
} from 'lucide-react';
import { useState } from 'react';

interface SuggestionCardsProps {
  suggestions: GeminiSuggestions;
  onSaveCaption?: (caption: string) => void;
}

export function SuggestionCards({ suggestions, onSaveCaption }: SuggestionCardsProps) {
  const [copiedItem, setCopiedItem] = useState<string | null>(null);

  const handleCopy = async (text: string, id: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedItem(id);
    setTimeout(() => setCopiedItem(null), 2000);
  };

  const hasContent =
    (suggestions.captions && suggestions.captions.length > 0) ||
    (suggestions.hashtags && suggestions.hashtags.length > 0) ||
    (suggestions.imageTypes && suggestions.imageTypes.length > 0) ||
    (suggestions.commentTemplates && suggestions.commentTemplates.length > 0);

  if (!hasContent) return null;

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {/* Captions */}
      {suggestions.captions && suggestions.captions.length > 0 && (
        <Card className="md:col-span-2">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <MessageSquare className="h-4 w-4 text-blue-600" />
              Caption Ideas
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {suggestions.captions.map((caption, index) => (
              <div
                key={index}
                className="p-3 bg-muted/50 rounded-lg border group hover:border-primary/30 transition-colors"
              >
                <p className="text-sm">{caption}</p>
                <div className="flex gap-2 mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-7 text-xs"
                    onClick={() => handleCopy(caption, `caption-${index}`)}
                  >
                    {copiedItem === `caption-${index}` ? (
                      <>
                        <Check className="h-3 w-3 mr-1" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3 mr-1" />
                        Copy
                      </>
                    )}
                  </Button>
                  {onSaveCaption && (
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-7 text-xs"
                      onClick={() => onSaveCaption(caption)}
                    >
                      <Save className="h-3 w-3 mr-1" />
                      Save to Post
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Hashtags */}
      {suggestions.hashtags && suggestions.hashtags.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <Hash className="h-4 w-4 text-green-600" />
              Hashtags
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {suggestions.hashtags.map((hashtag, index) => (
                <Badge
                  key={index}
                  variant="secondary"
                  className="cursor-pointer hover:bg-primary hover:text-primary-foreground transition-colors"
                  onClick={() => handleCopy(`#${hashtag}`, `hashtag-${index}`)}
                >
                  {copiedItem === `hashtag-${index}` ? (
                    <Check className="h-3 w-3 mr-1" />
                  ) : null}
                  #{hashtag}
                </Badge>
              ))}
            </div>
            <Button
              size="sm"
              variant="outline"
              className="mt-3 text-xs"
              onClick={() =>
                handleCopy(
                  suggestions.hashtags!.map(h => `#${h}`).join(' '),
                  'all-hashtags'
                )
              }
            >
              {copiedItem === 'all-hashtags' ? (
                <>
                  <Check className="h-3 w-3 mr-1" />
                  Copied All
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3 mr-1" />
                  Copy All
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Image Types */}
      {suggestions.imageTypes && suggestions.imageTypes.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <Image className="h-4 w-4 text-purple-600" />
              Visual Content Ideas
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {suggestions.imageTypes.map((imageType, index) => (
                <li
                  key={index}
                  className="text-sm flex items-start gap-2 p-2 bg-muted/50 rounded"
                >
                  <span className="text-primary font-medium">{index + 1}.</span>
                  <span>{imageType}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Comment Templates */}
      {suggestions.commentTemplates && suggestions.commentTemplates.length > 0 && (
        <Card className="md:col-span-2">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <Reply className="h-4 w-4 text-orange-600" />
              Engagement Templates
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {suggestions.commentTemplates.map((template, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-2 bg-muted/50 rounded group"
              >
                <p className="text-sm flex-1">{template}</p>
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-7 opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={() => handleCopy(template, `template-${index}`)}
                >
                  {copiedItem === `template-${index}` ? (
                    <Check className="h-3 w-3" />
                  ) : (
                    <Copy className="h-3 w-3" />
                  )}
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
