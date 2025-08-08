
import React, { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Send, Clock, CheckCircle2, AlertCircle, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { MobileLayout } from "@/components/mobile/MobileLayout";
import { MobileCard } from "@/components/ui/mobile-card";
import { useAppState } from "@/lib/hooks/useAppState";
import { formatDistanceToNow } from "date-fns";

interface Message {
  id: number;
  senderId: number;
  receiverId: number;
  content: string;
  timestamp: string;
  read: boolean;
  sender: {
    id: number;
    fullName: string;
    role: string;
  };
  receiver: {
    id: number;
    fullName: string;
    role: string;
  };
}

interface Alert {
  id: number;
  type: string;
  message: string;
  timestamp: string;
  read: boolean;
}

const MobileMessages: React.FC = () => {
  const { state } = useAppState();
  const [newMessage, setNewMessage] = useState("");
  const [selectedRecipient, setSelectedRecipient] = useState<number>(1); // Default to admin
  const queryClient = useQueryClient();

  // Fetch user's alerts (used as notifications)
  const { data: alerts = [], refetch: refetchAlerts } = useQuery<Alert[]>({
    queryKey: ["alerts", state.user?.id],
    queryFn: async () => {
      if (!state.user?.id) return [];
      const response = await fetch(`/api/users/${state.user.id}/alerts`, {
        headers: {
          'x-session-id': state.sessionId || ''
        }
      });
      if (!response.ok) throw new Error("Failed to fetch alerts");
      return response.json();
    },
    enabled: !!state.user?.id
  });

  // Mock messages query (in production, implement real messaging system)
  const { data: messages = [] } = useQuery<Message[]>({
    queryKey: ["messages", state.user?.id],
    queryFn: async () => {
      // Mock messages for demonstration
      return [
        {
          id: 1,
          senderId: 1,
          receiverId: state.user?.id || 2,
          content: "Welcome to the Bond Tracker system. Please make sure to complete your daily check-ins on time.",
          timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
          read: true,
          sender: { id: 1, fullName: "Stephen Northup", role: "admin" },
          receiver: { id: state.user?.id || 2, fullName: state.user?.fullName || "Client", role: "client" }
        },
        {
          id: 2,
          senderId: state.user?.id || 2,
          receiverId: 1,
          content: "Thank you for the welcome message. I have a question about my upcoming court date.",
          timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
          read: false,
          sender: { id: state.user?.id || 2, fullName: state.user?.fullName || "Client", role: "client" },
          receiver: { id: 1, fullName: "Stephen Northup", role: "admin" }
        }
      ];
    },
    enabled: !!state.user?.id
  });

  // Mock send message mutation
  const sendMessageMutation = useMutation({
    mutationFn: async (messageData: { content: string; receiverId: number }) => {
      // In production, implement real message sending
      console.log("Sending message:", messageData);
      return Promise.resolve({
        id: Date.now(),
        senderId: state.user?.id,
        receiverId: messageData.receiverId,
        content: messageData.content,
        timestamp: new Date().toISOString(),
        read: false
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["messages"] });
      setNewMessage("");
    }
  });

  // Mark alerts as read when viewed
  const markAlertAsRead = useMutation({
    mutationFn: async (alertId: number) => {
      const response = await fetch(`/api/alerts/${alertId}/read`, {
        method: 'PATCH',
        headers: {
          'x-session-id': state.sessionId || ''
        }
      });
      if (!response.ok) throw new Error("Failed to mark alert as read");
      return response.json();
    },
    onSuccess: () => {
      refetchAlerts();
    }
  });

  const handleSendMessage = () => {
    if (!newMessage.trim()) return;
    sendMessageMutation.mutate({
      content: newMessage,
      receiverId: selectedRecipient
    });
  };

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'payment_received':
        return <CheckCircle2 className="h-4 w-4 text-green-500" />;
      case 'upcoming_court':
        return <Clock className="h-4 w-4 text-blue-500" />;
      case 'outside_zone':
        return <AlertCircle className="h-4 w-4 text-red-500" />;
      default:
        return <MessageSquare className="h-4 w-4 text-gray-500" />;
    }
  };

  const getAlertBadgeColor = (type: string) => {
    switch (type) {
      case 'payment_received':
        return 'bg-green-100 text-green-800';
      case 'upcoming_court':
        return 'bg-blue-100 text-blue-800';
      case 'outside_zone':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <MobileLayout title="Messages" showBack>
      <div className="space-y-4">
        {/* Notifications/Alerts Section */}
        <MobileCard title="Recent Notifications">
          {alerts.length === 0 ? (
            <div className="text-center py-4 text-gray-500">
              <MessageSquare className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p>No notifications</p>
            </div>
          ) : (
            <ScrollArea className="h-48">
              <div className="space-y-3">
                {alerts.slice(0, 5).map((alert) => (
                  <div
                    key={alert.id}
                    className={`p-3 rounded-lg border ${!alert.read ? 'bg-blue-50 border-blue-200' : 'bg-gray-50'}`}
                    onClick={() => !alert.read && markAlertAsRead.mutate(alert.id)}
                  >
                    <div className="flex items-start gap-3">
                      {getAlertIcon(alert.type)}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <Badge
                            variant="secondary"
                            className={`text-xs ${getAlertBadgeColor(alert.type)}`}
                          >
                            {alert.type.replace('_', ' ')}
                          </Badge>
                          <span className="text-xs text-gray-500">
                            {formatDistanceToNow(new Date(alert.timestamp), { addSuffix: true })}
                          </span>
                        </div>
                        <p className="text-sm">{alert.message}</p>
                        {!alert.read && (
                          <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          )}
        </MobileCard>

        {/* Messages Section */}
        <MobileCard title="Messages">
          <div className="space-y-4">
            {/* Message List */}
            <ScrollArea className="h-64">
              <div className="space-y-3">
                {messages.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <MessageSquare className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p>No messages yet</p>
                  </div>
                ) : (
                  messages.map((message) => (
                    <div
                      key={message.id}
                      className={`p-3 rounded-lg ${
                        message.senderId === state.user?.id
                          ? 'bg-primary/10 ml-8'
                          : 'bg-gray-100 mr-8'
                      }`}
                    >
                      <div className="flex justify-between items-start mb-2">
                        <span className="font-medium text-sm">
                          {message.senderId === state.user?.id ? 'You' : message.sender.fullName}
                        </span>
                        <span className="text-xs text-gray-500">
                          {formatDistanceToNow(new Date(message.timestamp), { addSuffix: true })}
                        </span>
                      </div>
                      <p className="text-sm">{message.content}</p>
                    </div>
                  ))
                )}
              </div>
            </ScrollArea>

            <Separator />

            {/* Message Input */}
            <div className="space-y-3">
              <Textarea
                placeholder="Type your message here..."
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                className="min-h-[80px]"
              />
              <Button
                onClick={handleSendMessage}
                disabled={!newMessage.trim() || sendMessageMutation.isPending}
                className="w-full"
              >
                <Send className="h-4 w-4 mr-2" />
                {sendMessageMutation.isPending ? 'Sending...' : 'Send Message'}
              </Button>
            </div>
          </div>
        </MobileCard>

        {/* Quick Actions */}
        <MobileCard title="Quick Actions">
          <div className="grid grid-cols-2 gap-3">
            <Button variant="outline" size="sm">
              <AlertCircle className="h-4 w-4 mr-2" />
              Report Issue
            </Button>
            <Button variant="outline" size="sm">
              <Clock className="h-4 w-4 mr-2" />
              Schedule Call
            </Button>
          </div>
        </MobileCard>
      </div>
    </MobileLayout>
  );
};

export default MobileMessages;
