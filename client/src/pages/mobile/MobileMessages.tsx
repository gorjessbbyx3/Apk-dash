import React, { useState } from "react";
import MobileLayout from "@/components/mobile/MobileLayout";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { 
  MessageCircle, 
  Send, 
  ChevronRight, 
  AlertCircle, 
  Bell, 
  CheckCircle 
} from "lucide-react";
import { useAppState } from "@/lib/hooks/useAppState";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

const MobileMessages: React.FC = () => {
  const { state } = useAppState();
  const { toast } = useToast();
  const [message, setMessage] = useState("");
  
  // Simulated message data - in a real app, this would come from the API
  const messageGroups = [
    {
      id: 1,
      title: "Court Updates",
      lastMessage: "Your court date has been confirmed for June 15, 2025.",
      timestamp: "2 hours ago",
      unread: 2,
      icon: <Bell className="h-5 w-5 text-blue-500" />
    },
    {
      id: 2,
      title: "Payment Reminders",
      lastMessage: "Your next payment of $250 is due in 5 days.",
      timestamp: "Yesterday",
      unread: 0,
      icon: <AlertCircle className="h-5 w-5 text-amber-500" />
    },
    {
      id: 3,
      title: "Check-in Confirmations",
      lastMessage: "Your check-in for May 19, 2025 has been verified.",
      timestamp: "3 days ago",
      unread: 0,
      icon: <CheckCircle className="h-5 w-5 text-green-500" />
    }
  ];
  
  // Get alerts for this user
  const { data: alerts, isLoading } = useQuery({
    queryKey: [`/api/users/${state.user?.id}/alerts`],
    enabled: !!state.user,
    staleTime: 60000 // 1 minute
  });
  
  // Send message mutation
  const sendMessageMutation = useMutation({
    mutationFn: async (messageText: string) => {
      // Add encryption for sensitive message content
      const encryptedMessage = await window.crypto.subtle.digest(
        "SHA-256",
        new TextEncoder().encode(messageText)
      );
      
      return apiRequest('POST', '/api/messages', {
          userId: state.user?.id,
          message: messageText,
          messageHash: Array.from(new Uint8Array(encryptedMessage))
            .map(b => b.toString(16).padStart(2, '0'))
            .join(''),
          timestamp: new Date(),
          permanent: true,
          deviceInfo: {
            type: 'mobile',
            platform: navigator.platform,
            userAgent: navigator.userAgent
          }
      }, {
        headers: {
          'X-Client-Token': state.user?.token || '',
          'X-Message-Type': 'permanent'
        }
      });
    },
    onSuccess: () => {
      setMessage("");
      toast({
        title: "Message Sent",
        description: "Your message has been sent to your agent.",
      });
      queryClient.invalidateQueries({ queryKey: [`/api/users/${state.user?.id}/alerts`] });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to send message. Please try again.",
        variant: "destructive"
      });
    }
  });
  
  const handleSendMessage = () => {
    if (!message.trim()) {
      toast({
        title: "Empty Message",
        description: "Please enter a message before sending.",
        variant: "destructive"
      });
      return;
    }
    
    sendMessageMutation.mutate(message);
  };
  
  return (
    <MobileLayout title="Messages" showBackButton={false}>
      <div className="space-y-6">
        {/* Message categories */}
        <div className="space-y-4">
          <h2 className="text-lg font-semibold">Message Categories</h2>
          
          {messageGroups.map((group) => (
            <Card key={group.id} className="p-4 flex items-center">
              <div className="h-10 w-10 rounded-full bg-gray-100 flex items-center justify-center mr-3">
                {group.icon}
              </div>
              <div className="flex-1">
                <div className="flex justify-between">
                  <h3 className="font-medium">{group.title}</h3>
                  <span className="text-xs text-gray-500">{group.timestamp}</span>
                </div>
                <p className="text-sm text-gray-600 truncate">{group.lastMessage}</p>
              </div>
              <div className="ml-2 flex items-center">
                {group.unread > 0 && (
                  <Badge className="mr-2">{group.unread}</Badge>
                )}
                <ChevronRight className="h-4 w-4 text-gray-400" />
              </div>
            </Card>
          ))}
        </div>
        
        {/* Recent alerts */}
        <div className="space-y-4">
          <h2 className="text-lg font-semibold">Recent Updates</h2>
          
          {isLoading ? (
            <Card className="p-4 flex items-center justify-center">
              <p className="text-gray-500">Loading alerts...</p>
            </Card>
          ) : alerts && alerts.length > 0 ? (
            alerts.slice(0, 3).map((alert: any, index: number) => (
              <Card key={index} className="p-4">
                <div className="flex items-start">
                  <div className="rounded-full p-2 bg-blue-50 mr-3">
                    <MessageCircle className="h-4 w-4 text-blue-500" />
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between">
                      <h3 className="font-medium text-sm">
                        {alert.type === 'upcoming_court' ? 'Court Update' : 
                         alert.type === 'payment_due' ? 'Payment Reminder' : 
                         alert.type === 'outside_zone' ? 'Check-in Alert' : 
                         'System Message'}
                      </h3>
                      <span className="text-xs text-gray-500">
                        {new Date(alert.timestamp).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mt-1">{alert.message}</p>
                  </div>
                </div>
              </Card>
            ))
          ) : (
            <Card className="p-4 flex items-center justify-center">
              <p className="text-gray-500">No recent alerts</p>
            </Card>
          )}
        </div>
        
        {/* Message form */}
        <div className="space-y-4">
          <h2 className="text-lg font-semibold">Contact Your Agent</h2>
          
          <Card className="p-4">
            <div className="space-y-4">
              <p className="text-sm text-gray-600">
                Send a message to your bail bond agent if you have any questions or concerns.
              </p>
              
              <Textarea 
                placeholder="Type your message here..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={3}
                className="resize-none"
              />
              
              <div className="flex justify-end">
                <Button 
                  onClick={handleSendMessage}
                  disabled={sendMessageMutation.isPending || !message.trim()}
                >
                  {sendMessageMutation.isPending ? 
                    "Sending..." : 
                    <>
                      <Send className="h-4 w-4 mr-2" />
                      Send Message
                    </>
                  }
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </MobileLayout>
  );
};

export default MobileMessages;