
import React, { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { AlertCircle, Bell } from "lucide-react";

interface RSSItem {
  title: string;
  link?: string;
  content?: string;
  guid?: string;
  isoDate?: string;
}

const CourtCaseRSSMonitor: React.FC = () => {
  const { toast } = useToast();
  const [lastCheck, setLastCheck] = useState<Date>(new Date());

  const { data: feedData } = useQuery({
    queryKey: ['rssFeed'],
    queryFn: async () => {
      const response = await fetch('/api/rss/feed');
      return response.json();
    }
  });

  useEffect(() => {
    const checkFeed = () => {
      setLastCheck(new Date());
    };

    const interval = setInterval(checkFeed, 5 * 60 * 1000); // Check every 5 minutes
    return () => clearInterval(interval);
  }, []);

  const alertAdmin = async (item: RSSItem, clientName: string) => {
    toast({
      title: "Court Case Alert",
      description: `New court case found for client: ${clientName}`,
    });
  };

  const handleNewCases = async () => {
    if (!feedData?.items) return;

    const clientNames = (feedData.clients || []).map((c: any) => 
      c.fullName.toLowerCase()
    );

    for (const item of feedData.items) {
      const matchedClient = clientNames.find(name => 
        item.title.toLowerCase().includes(name) && name.length > 3
      );

      const client = feedData.clients.find((c: any) => 
        c.fullName.toLowerCase().includes(matchedClient)
      );

      if (client) {
        await alertAdmin(item, client.fullName);
      }
    }
  };

  useEffect(() => {
    if (feedData) {
      handleNewCases();
    }
  }, [feedData]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bell className="h-5 w-5" />
          RSS Feed Monitor
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <AlertCircle className="h-4 w-4" />
          Last checked: {lastCheck.toLocaleTimeString()}
        </div>
      </CardContent>
    </Card>
  );
};

export default CourtCaseRSSMonitor;
