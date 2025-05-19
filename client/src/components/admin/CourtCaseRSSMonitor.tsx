import React, { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { AlertCircle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

interface RSSItem {
  title: string;
  link: string;
  guid?: string;
  isoDate?: string;
}

const CourtCaseRSSMonitor: React.FC = () => {
  const { toast } = useToast();
  const [lastChecked, setLastChecked] = useState<Date>(new Date());

  const { data: rssFeed, error } = useQuery({
    queryKey: ['rssFeed'],
    queryFn: async () => {
      const response = await fetch('/api/rss-feed');
      if (!response.ok) throw new Error('Failed to fetch RSS feed');
      return response.json();
    }
  });

  useEffect(() => {
    setLastChecked(new Date());
  }, [rssFeed]);

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>Error</AlertTitle>
        <AlertDescription>Failed to load court case updates</AlertDescription>
      </Alert>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Court Case Monitor</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-gray-500">Last checked: {lastChecked.toLocaleTimeString()}</p>
      </CardContent>
    </Card>
  );
};

export default CourtCaseRSSMonitor;