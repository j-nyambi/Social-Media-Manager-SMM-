import { User, InviteRequest } from '../../types';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { AdminQuickLogin } from './AdminQuickLogin';
import { UserLoginForm } from './UserLoginForm';
import { InviteRequestForm } from './InviteRequestForm';

interface AuthPageProps {
  users: User[];
  inviteRequests: InviteRequest[];
  onLogin: (user: User) => void;
  onInviteRequest: (request: Omit<InviteRequest, 'id' | 'requestedAt' | 'status'>) => void;
}

export function AuthPage({ users, inviteRequests, onLogin, onInviteRequest }: AuthPageProps) {
  const existingEmails = users.map(u => u.email);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/5 via-background to-primary/10 p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold">Social Media Manager</h1>
          <p className="text-muted-foreground mt-1">
            Manage your social media content workflow
          </p>
        </div>

        <Tabs defaultValue="demo" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="demo">Demo</TabsTrigger>
            <TabsTrigger value="login">Login</TabsTrigger>
            <TabsTrigger value="request">Request Access</TabsTrigger>
          </TabsList>

          <TabsContent value="demo" className="mt-4">
            <AdminQuickLogin users={users} onLogin={onLogin} />
          </TabsContent>

          <TabsContent value="login" className="mt-4">
            <UserLoginForm users={users} onLogin={onLogin} />
          </TabsContent>

          <TabsContent value="request" className="mt-4">
            <InviteRequestForm
              existingRequests={inviteRequests}
              existingEmails={existingEmails}
              onSubmit={onInviteRequest}
            />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
