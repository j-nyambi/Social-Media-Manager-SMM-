import { useState } from 'react';
import { InviteRequest } from '../../types';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { UserPlus, CheckCircle, AlertCircle } from 'lucide-react';

interface InviteRequestFormProps {
  existingRequests: InviteRequest[];
  existingEmails: string[];
  onSubmit: (request: Omit<InviteRequest, 'id' | 'requestedAt' | 'status'>) => void;
}

export function InviteRequestForm({ existingRequests, existingEmails, onSubmit }: InviteRequestFormProps) {
  const [name, setName] = useState('');
  const [surname, setSurname] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Validation
    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    // Check if email already exists
    const emailLower = email.toLowerCase();
    if (existingEmails.some(e => e.toLowerCase() === emailLower)) {
      setError('An account with this email already exists');
      return;
    }

    // Check if there's already a pending request
    const pendingRequest = existingRequests.find(
      r => r.email.toLowerCase() === emailLower && r.status === 'pending'
    );
    if (pendingRequest) {
      setError('You already have a pending access request');
      return;
    }

    setIsLoading(true);

    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 500));

    onSubmit({
      name,
      surname,
      email,
      password,
      message: message || undefined,
    });

    setIsSubmitted(true);
    setIsLoading(false);
  };

  if (isSubmitted) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="text-center space-y-4">
            <div className="flex justify-center">
              <CheckCircle className="h-12 w-12 text-green-600" />
            </div>
            <h3 className="text-lg font-semibold">Request Submitted!</h3>
            <p className="text-muted-foreground">
              Your access request has been submitted successfully. An administrator will review your request and you'll be notified once approved.
            </p>
            <p className="text-sm text-muted-foreground">
              You can try logging in once your request is approved.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="text-center">
        <CardTitle className="flex items-center justify-center gap-2">
          <UserPlus className="h-5 w-5" />
          Request Access
        </CardTitle>
        <CardDescription>
          Fill in your details to request platform access
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="flex items-center gap-2 p-3 text-sm text-destructive bg-destructive/10 rounded-md">
              <AlertCircle className="h-4 w-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="request-name">First Name</Label>
              <Input
                id="request-name"
                type="text"
                placeholder="John"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="request-surname">Last Name</Label>
              <Input
                id="request-surname"
                type="text"
                placeholder="Doe"
                value={surname}
                onChange={(e) => setSurname(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="request-email">Email</Label>
            <Input
              id="request-email"
              type="email"
              placeholder="john.doe@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="request-password">Password</Label>
            <Input
              id="request-password"
              type="password"
              placeholder="Create a password (min 6 characters)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="request-confirm-password">Confirm Password</Label>
            <Input
              id="request-confirm-password"
              type="password"
              placeholder="Confirm your password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="request-message">Message (Optional)</Label>
            <Textarea
              id="request-message"
              placeholder="Tell us why you'd like access to the platform..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={3}
            />
          </div>

          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? 'Submitting...' : 'Submit Request'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
