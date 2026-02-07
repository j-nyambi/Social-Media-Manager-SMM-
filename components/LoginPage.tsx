import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { User } from '../types';

interface LoginPageProps {
  users: User[];
  onLogin: (user: User) => void;
}

export function LoginPage({ users, onLogin }: LoginPageProps) {
  const [email, setEmail] = useState('');

  const handleLogin = (user: User) => {
    onLogin(user);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/5 to-primary/10 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle>Social Media Manager</CardTitle>
          <CardDescription>
            Select a user to login and explore the platform
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label>Quick Login</Label>
            <p className="text-sm text-muted-foreground mb-3">
              Click on any user below to login with that role
            </p>
            <div className="space-y-2">
              {users.map(user => (
                <Button
                  key={user.id}
                  variant="outline"
                  className="w-full justify-start"
                  onClick={() => handleLogin(user)}
                >
                  <div className="text-left">
                    <div>{user.name}</div>
                    <div className="text-xs text-muted-foreground">
                      {user.email} • <span className="capitalize">{user.role}</span>
                    </div>
                  </div>
                </Button>
              ))}
            </div>
          </div>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-card px-2 text-muted-foreground">Or</span>
            </div>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Enter your password"
              />
            </div>
            <Button className="w-full" disabled>
              Login (Demo only - use quick login above)
            </Button>
          </div>

          <div className="text-center text-xs text-muted-foreground">
            <p>This is a demo application showcasing different user roles:</p>
            <ul className="mt-2 space-y-1">
              <li>• Admin: Full access to all features</li>
              <li>• Approver: Review and approve posts</li>
              <li>• Creator: Create and edit content</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
