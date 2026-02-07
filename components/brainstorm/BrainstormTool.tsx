import { useState, useRef, useEffect } from 'react';
import { BrainstormMessage, BrainstormSession, Platform } from '../../types';
import { generateChatResponse, isGeminiConfigured, GeminiSuggestions } from '../../lib/gemini';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { ChatMessage } from './ChatMessage';
import { SuggestionCards } from './SuggestionCards';
import { SaveToPostDialog } from './SaveToPostDialog';
import {
  Sparkles,
  Send,
  Loader2,
  AlertCircle,
  Lightbulb,
  Plus,
  History,
  Trash2,
} from 'lucide-react';

interface BrainstormToolProps {
  currentUserId: string;
  sessions: BrainstormSession[];
  onSaveSession: (session: BrainstormSession) => void;
  onDeleteSession: (sessionId: string) => void;
  onCreatePost: (data: {
    content: string;
    platforms: Platform[];
    scheduledDate?: Date;
    eventName?: string;
    hashtags: string[];
  }) => void;
}

const starterPrompts = [
  "Help me create content for a product launch",
  "I need ideas for behind-the-scenes content",
  "Suggest captions for a motivational Monday post",
  "Help me brainstorm content for an upcoming sale",
  "I want to create engaging Q&A content",
];

export function BrainstormTool({
  currentUserId,
  sessions,
  onSaveSession,
  onDeleteSession,
  onCreatePost,
}: BrainstormToolProps) {
  const [messages, setMessages] = useState<BrainstormMessage[]>([]);
  const [currentSuggestions, setCurrentSuggestions] = useState<GeminiSuggestions | null>(null);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [captionToSave, setCaptionToSave] = useState('');
  const [showHistory, setShowHistory] = useState(false);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const isConfigured = isGeminiConfigured();

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: BrainstormMessage = {
      id: String(Date.now()),
      role: 'user',
      content: input.trim(),
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setError(null);
    setIsLoading(true);
    setCurrentSuggestions(null);

    const conversationHistory = messages.map(m => ({
      role: m.role,
      content: m.content,
    }));

    const result = await generateChatResponse(input.trim(), conversationHistory);

    setIsLoading(false);

    if (result.success && result.response) {
      const assistantMessage: BrainstormMessage = {
        id: String(Date.now() + 1),
        role: 'assistant',
        content: result.response,
        suggestions: result.suggestions,
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, assistantMessage]);
      if (result.suggestions) {
        setCurrentSuggestions(result.suggestions);
      }
    } else {
      setError(result.error || 'Failed to get response');
    }
  };

  const handleStarterClick = (prompt: string) => {
    setInput(prompt);
    textareaRef.current?.focus();
  };

  const handleSaveCaption = (caption: string) => {
    setCaptionToSave(caption);
    setShowSaveDialog(true);
  };

  const handleSavePost = (data: {
    content: string;
    platforms: Platform[];
    scheduledDate?: Date;
    eventName?: string;
    hashtags: string[];
  }) => {
    onCreatePost(data);
    setShowSaveDialog(false);
    setCaptionToSave('');
  };

  const handleNewChat = () => {
    // Save current session if there are messages
    if (messages.length > 0) {
      const session: BrainstormSession = {
        id: currentSessionId || String(Date.now()),
        title: messages[0]?.content.substring(0, 50) + '...' || 'Untitled Session',
        messages,
        createdAt: new Date(),
        createdBy: currentUserId,
      };
      onSaveSession(session);
    }

    setMessages([]);
    setCurrentSuggestions(null);
    setCurrentSessionId(null);
    setError(null);
  };

  const handleLoadSession = (session: BrainstormSession) => {
    setMessages(session.messages);
    setCurrentSessionId(session.id);
    const lastMessage = session.messages.filter(m => m.role === 'assistant').pop();
    if (lastMessage?.suggestions) {
      setCurrentSuggestions(lastMessage.suggestions);
    } else {
      setCurrentSuggestions(null);
    }
    setShowHistory(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="p-6 space-y-6 h-full flex flex-col">
      <div className="flex justify-between items-start">
        <div>
          <h2 className="flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-primary" />
            AI Brainstorm
          </h2>
          <p className="text-muted-foreground mt-1">
            Generate creative content ideas powered by AI
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowHistory(!showHistory)}
          >
            <History className="h-4 w-4 mr-2" />
            History
          </Button>
          <Button variant="outline" size="sm" onClick={handleNewChat}>
            <Plus className="h-4 w-4 mr-2" />
            New Chat
          </Button>
        </div>
      </div>

      {!isConfigured && (
        <Card className="border-yellow-500/50 bg-yellow-500/10">
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-yellow-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-yellow-800">API Key Required</p>
                <p className="text-sm text-yellow-700 mt-1">
                  To use the AI brainstorming feature, please add your Google Gemini API key
                  to the <code className="bg-yellow-200/50 px-1 rounded">.env.local</code> file:
                </p>
                <code className="text-xs bg-yellow-200/50 px-2 py-1 rounded mt-2 block">
                  NEXT_PUBLIC_GEMINI_API_KEY=your_api_key_here
                </code>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="flex-1 flex gap-6 min-h-0">
        {/* Chat History Sidebar */}
        {showHistory && (
          <Card className="w-64 flex-shrink-0 overflow-hidden flex flex-col">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Chat History</CardTitle>
            </CardHeader>
            <CardContent className="flex-1 overflow-y-auto space-y-2 pt-0">
              {sessions.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No saved sessions
                </p>
              ) : (
                sessions.map(session => (
                  <div
                    key={session.id}
                    className="p-2 border rounded hover:bg-muted/50 cursor-pointer group"
                    onClick={() => handleLoadSession(session)}
                  >
                    <p className="text-sm font-medium truncate">{session.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(session.createdAt).toLocaleDateString()}
                    </p>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 absolute right-2 top-2"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteSession(session.id);
                      }}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        )}

        {/* Main Chat Area */}
        <div className="flex-1 flex flex-col min-h-0">
          <Card className="flex-1 overflow-hidden flex flex-col">
            <CardContent className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center">
                  <Lightbulb className="h-12 w-12 text-muted-foreground/50 mb-4" />
                  <h3 className="text-lg font-medium">Start Brainstorming</h3>
                  <p className="text-muted-foreground text-sm max-w-md mt-2">
                    Ask me to help you generate captions, hashtags, content ideas,
                    and more for your social media posts.
                  </p>
                  <div className="mt-6 space-y-2 w-full max-w-md">
                    <p className="text-xs text-muted-foreground">Try these prompts:</p>
                    {starterPrompts.map((prompt, idx) => (
                      <Button
                        key={idx}
                        variant="outline"
                        className="w-full justify-start text-left h-auto py-2 text-sm"
                        onClick={() => handleStarterClick(prompt)}
                      >
                        {prompt}
                      </Button>
                    ))}
                  </div>
                </div>
              ) : (
                <>
                  {messages.map(message => (
                    <ChatMessage key={message.id} message={message} />
                  ))}

                  {isLoading && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span className="text-sm">Thinking...</span>
                    </div>
                  )}

                  {error && (
                    <div className="flex items-center gap-2 p-3 bg-destructive/10 text-destructive rounded-lg">
                      <AlertCircle className="h-4 w-4" />
                      <span className="text-sm">{error}</span>
                    </div>
                  )}

                  <div ref={messagesEndRef} />
                </>
              )}
            </CardContent>

            {/* Input Area */}
            <div className="border-t p-4">
              <div className="flex gap-2">
                <Textarea
                  ref={textareaRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Type your message... (Press Enter to send, Shift+Enter for new line)"
                  className="min-h-[60px] max-h-[120px] resize-none"
                  disabled={!isConfigured || isLoading}
                />
                <Button
                  onClick={handleSend}
                  disabled={!input.trim() || isLoading || !isConfigured}
                  className="h-auto"
                >
                  {isLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </div>
          </Card>
        </div>

        {/* Suggestions Panel */}
        {currentSuggestions && (
          <div className="w-96 flex-shrink-0 overflow-y-auto">
            <SuggestionCards
              suggestions={currentSuggestions}
              onSaveCaption={handleSaveCaption}
            />
          </div>
        )}
      </div>

      <SaveToPostDialog
        open={showSaveDialog}
        onClose={() => {
          setShowSaveDialog(false);
          setCaptionToSave('');
        }}
        onSave={handleSavePost}
        initialContent={captionToSave}
        initialHashtags={currentSuggestions?.hashtags?.slice(0, 5)}
      />
    </div>
  );
}
