import { User } from '../../types';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Shield, Users, PenTool } from 'lucide-react';

interface AdminQuickLoginProps {
  users: User[];
  onLogin: (user: User) => void;
}

const roleIcons = {
  admin: Shield,
  approver: Users,
  creator: PenTool,
};

const roleColors = {
  admin: 'text-red-600',
  approver: 'text-blue-600',
  creator: 'text-green-600',
};

export function AdminQuickLogin({ users, onLogin }: AdminQuickLoginProps) {
  const approvedUsers = users.filter(u => u.status === 'approved');

  return (
    <Card>
      <CardHeader className="text-center">
        <CardTitle>Quick Demo Login</CardTitle>
        <CardDescription>
          Select a user to explore the platform with different roles
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {approvedUsers.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-4">
            No approved users available
          </p>
        ) : (
          approvedUsers.map(user => {
            const Icon = roleIcons[user.role];
            return (
              <Button
                key={user.id}
                variant="outline"
                className="w-full justify-start h-auto py-3"
                onClick={() => onLogin(user)}
              >
                <div className="flex items-center gap-3 w-full">
                  <Icon className={`h-5 w-5 ${roleColors[user.role]}`} />
                  <div className="text-left flex-1">
                    <div className="font-medium">{user.name} {user.surname}</div>
                    <div className="text-xs text-muted-foreground">
                      {user.email} • <span className="capitalize">{user.role}</span>
                    </div>
                  </div>
                </div>
              </Button>
            );
          })
        )}

        <div className="mt-4 text-center text-xs text-muted-foreground">
          <p>Demo roles:</p>
          <ul className="mt-2 space-y-1">
            <li className="flex items-center justify-center gap-1">
              <Shield className="h-3 w-3 text-red-600" /> Admin: Full access
            </li>
            <li className="flex items-center justify-center gap-1">
              <Users className="h-3 w-3 text-blue-600" /> Approver: Review posts
            </li>
            <li className="flex items-center justify-center gap-1">
              <PenTool className="h-3 w-3 text-green-600" /> Creator: Create content
            </li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}
