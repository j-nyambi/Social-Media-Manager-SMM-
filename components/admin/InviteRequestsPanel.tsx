import { useState } from 'react';
import { InviteRequest, UserRole } from '../../types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Badge } from '../ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import {
  UserPlus,
  Check,
  X,
  Clock,
  Mail,
  User,
  MessageSquare,
  Shield,
  Users,
  PenTool,
  AlertCircle,
} from 'lucide-react';

interface InviteRequestsPanelProps {
  requests: InviteRequest[];
  onApprove: (requestId: string, role: UserRole) => void;
  onDecline: (requestId: string, reason?: string) => void;
}

interface ApproveDialogState {
  isOpen: boolean;
  request: InviteRequest | null;
  selectedRole: UserRole;
}

interface DeclineDialogState {
  isOpen: boolean;
  request: InviteRequest | null;
  reason: string;
}

const roleOptions: { value: UserRole; label: string; icon: React.ElementType; description: string }[] = [
  { value: 'creator', label: 'Creator', icon: PenTool, description: 'Can create and edit content' },
  { value: 'approver', label: 'Approver', icon: Users, description: 'Can review and approve posts' },
  { value: 'admin', label: 'Admin', icon: Shield, description: 'Full access to all features' },
];

export function InviteRequestsPanel({ requests, onApprove, onDecline }: InviteRequestsPanelProps) {
  const [approveDialog, setApproveDialog] = useState<ApproveDialogState>({
    isOpen: false,
    request: null,
    selectedRole: 'creator',
  });

  const [declineDialog, setDeclineDialog] = useState<DeclineDialogState>({
    isOpen: false,
    request: null,
    reason: '',
  });

  const pendingRequests = requests.filter(r => r.status === 'pending');
  const processedRequests = requests.filter(r => r.status !== 'pending');

  const handleApproveClick = (request: InviteRequest) => {
    setApproveDialog({ isOpen: true, request, selectedRole: 'creator' });
  };

  const handleDeclineClick = (request: InviteRequest) => {
    setDeclineDialog({ isOpen: true, request, reason: '' });
  };

  const handleConfirmApprove = () => {
    if (approveDialog.request) {
      onApprove(approveDialog.request.id, approveDialog.selectedRole);
      setApproveDialog({ isOpen: false, request: null, selectedRole: 'creator' });
    }
  };

  const handleConfirmDecline = () => {
    if (declineDialog.request) {
      onDecline(declineDialog.request.id, declineDialog.reason || undefined);
      setDeclineDialog({ isOpen: false, request: null, reason: '' });
    }
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h2 className="flex items-center gap-2">
          <UserPlus className="h-6 w-6" />
          Invite Requests
        </h2>
        <p className="text-muted-foreground mt-1">
          Review and manage access requests from new users
        </p>
      </div>

      {/* Pending Requests */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-yellow-600" />
            Pending Requests
            {pendingRequests.length > 0 && (
              <Badge variant="secondary">{pendingRequests.length}</Badge>
            )}
          </CardTitle>
          <CardDescription>
            These users are waiting for approval to access the platform
          </CardDescription>
        </CardHeader>
        <CardContent>
          {pendingRequests.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <UserPlus className="h-12 w-12 mx-auto mb-3 opacity-50" />
              <p>No pending requests</p>
            </div>
          ) : (
            <div className="space-y-4">
              {pendingRequests.map(request => (
                <div
                  key={request.id}
                  className="flex items-start justify-between p-4 border rounded-lg bg-card"
                >
                  <div className="space-y-2 flex-1">
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4 text-muted-foreground" />
                      <span className="font-medium">
                        {request.name} {request.surname}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Mail className="h-4 w-4" />
                      <span>{request.email}</span>
                    </div>
                    {request.message && (
                      <div className="flex items-start gap-2 text-sm text-muted-foreground">
                        <MessageSquare className="h-4 w-4 mt-0.5" />
                        <span className="italic">"{request.message}"</span>
                      </div>
                    )}
                    <div className="text-xs text-muted-foreground">
                      Requested: {formatDate(request.requestedAt)}
                    </div>
                  </div>
                  <div className="flex gap-2 ml-4">
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-green-600 hover:text-green-700 hover:bg-green-50"
                      onClick={() => handleApproveClick(request)}
                    >
                      <Check className="h-4 w-4 mr-1" />
                      Approve
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      onClick={() => handleDeclineClick(request)}
                    >
                      <X className="h-4 w-4 mr-1" />
                      Decline
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Processed Requests */}
      {processedRequests.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Request History</CardTitle>
            <CardDescription>
              Previously processed access requests
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {processedRequests.map(request => (
                <div
                  key={request.id}
                  className="flex items-center justify-between p-3 border rounded-lg bg-muted/30"
                >
                  <div className="flex items-center gap-3">
                    <div>
                      <span className="font-medium">
                        {request.name} {request.surname}
                      </span>
                      <span className="text-sm text-muted-foreground ml-2">
                        ({request.email})
                      </span>
                    </div>
                  </div>
                  <Badge
                    variant={request.status === 'approved' ? 'default' : 'destructive'}
                  >
                    {request.status === 'approved' ? 'Approved' : 'Declined'}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Approve Dialog */}
      <Dialog
        open={approveDialog.isOpen}
        onOpenChange={(open) => !open && setApproveDialog({ ...approveDialog, isOpen: false })}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Approve Access Request</DialogTitle>
            <DialogDescription>
              Select a role for {approveDialog.request?.name} {approveDialog.request?.surname}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Assign Role</Label>
              <Select
                value={approveDialog.selectedRole}
                onValueChange={(value) =>
                  setApproveDialog({ ...approveDialog, selectedRole: value as UserRole })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {roleOptions.map(option => {
                    const Icon = option.icon;
                    return (
                      <SelectItem key={option.value} value={option.value}>
                        <div className="flex items-center gap-2">
                          <Icon className="h-4 w-4" />
                          <span>{option.label}</span>
                        </div>
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
              <p className="text-sm text-muted-foreground">
                {roleOptions.find(r => r.value === approveDialog.selectedRole)?.description}
              </p>
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setApproveDialog({ ...approveDialog, isOpen: false })}
            >
              Cancel
            </Button>
            <Button onClick={handleConfirmApprove}>
              <Check className="h-4 w-4 mr-2" />
              Approve User
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Decline Dialog */}
      <Dialog
        open={declineDialog.isOpen}
        onOpenChange={(open) => !open && setDeclineDialog({ ...declineDialog, isOpen: false })}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-destructive" />
              Decline Access Request
            </DialogTitle>
            <DialogDescription>
              Decline the request from {declineDialog.request?.name} {declineDialog.request?.surname}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="decline-reason">Reason (Optional)</Label>
              <Textarea
                id="decline-reason"
                placeholder="Provide a reason for declining this request..."
                value={declineDialog.reason}
                onChange={(e) =>
                  setDeclineDialog({ ...declineDialog, reason: e.target.value })
                }
                rows={3}
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeclineDialog({ ...declineDialog, isOpen: false })}
            >
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleConfirmDecline}>
              <X className="h-4 w-4 mr-2" />
              Decline Request
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
