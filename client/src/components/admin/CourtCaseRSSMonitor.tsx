import React, { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertTriangle, RefreshCw, ExternalLink } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

// Interface for RSS feed items
interface RSSItem {
  title: string;
  link: string;
  pubDate: string;
  content?: string;
  contentSnippet?: string;
  guid?: string;
  isoDate?: string;
}

const CourtCaseRSSMonitor: React.FC = () => {
  const { toast } = useToast();
  const [clientNames, setClientNames] = useState<string[]>([]);
  const [matchedCases, setMatchedCases] = useState<RSSItem[]>([]);

  // Fetch clients to get their names for matching
  const { data: clients } = useQuery({
    queryKey: ['/api/users'],
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Fetch RSS feed data
  const { data: rssFeed, isLoading, refetch, isError } = useQuery({
    queryKey: ['/api/court-rss'],
    staleTime: 15 * 60 * 1000, // 15 minutes
  });

  // Extract client names when clients data is loaded
  useEffect(() => {
    if (clients && Array.isArray(clients)) {
      const names = clients.map((client: any) => {
        // Split the full name into parts
        const nameParts = client.fullName.toLowerCase().split(' ');
        // Return individual parts and the full name for matching
        return [client.fullName.toLowerCase(), ...nameParts];
      }).flat();
      
      setClientNames(names);
    }
  }, [clients]);

  // Filter RSS items for matches with client names
  useEffect(() => {
    if (rssFeed && clientNames.length > 0) {
      const matches = rssFeed.items.filter((item: RSSItem) => {
        const lowerCaseTitle = item.title.toLowerCase();
        return clientNames.some(name => 
          lowerCaseTitle.includes(name) && name.length > 3 // Avoid matching short names that could be common words
        );
      });
      
      setMatchedCases(matches);
    }
  }, [rssFeed, clientNames]);

  const handleRefresh = () => {
    refetch();
    toast({
      title: "Refreshing court cases",
      description: "Checking for new court cases from the Hawaii courts system.",
    });
  };

  const handleCreateAlert = async (item: RSSItem) => {
    // Extract client name from the item
    const matchedClient = clientNames.find(name => 
      item.title.toLowerCase().includes(name) && name.length > 3
    );
    
    // Find the client ID based on the matched name
    const client = clients.find((c: any) => 
      c.fullName.toLowerCase().includes(matchedClient)
    );

    // Create alert for both admin and client
    if (client) {
      await Promise.all([
        // Alert for admin
        apiRequest('/api/alerts', {
          method: 'POST',
          body: JSON.stringify({
            type: 'admin_court_case',
            userId: 1, // Admin ID
            message: `Court case detected for ${client.fullName}: ${item.title}`,
            timestamp: new Date(),
            read: false
          })
        }),
        // Alert for client
        apiRequest('/api/alerts', {
          method: 'POST',
          body: JSON.stringify({
            type: 'court_case',
            userId: client.id,
            message: `New court case: ${item.title}`,
            timestamp: new Date(),
            read: false
          })
        })
      ]);
    
    if (client) {
      // Create an alert for this client
      apiRequest('/api/alerts', {
        method: 'POST',
        body: JSON.stringify({
          type: 'court_case',
          userId: client.id,
          message: `New court case detected: ${item.title}`,
          timestamp: new Date(),
          read: false
        })
      }).then(() => {
        toast({
          title: "Alert created",
          description: `Added court case alert for ${client.fullName}`,
        });
      }).catch(err => {
        toast({
          title: "Error creating alert",
          description: "Could not create alert for this court case.",
          variant: "destructive"
        });
      });
    }
  };

  if (isError) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Hawaii Court Cases Monitor</span>
            <Button variant="outline" size="sm" onClick={handleRefresh}>
              <RefreshCw className="h-4 w-4 mr-2" />
              Retry
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center p-6 text-center">
            <AlertTriangle className="h-10 w-10 text-amber-500 mb-2" />
            <p className="mb-4">Could not load court case data from the RSS feed.</p>
            <p className="text-sm text-gray-500">
              The Hawaii courts system RSS feed may be unavailable or there might be connection issues.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Hawaii Court Cases Monitor</span>
          <Button variant="outline" size="sm" onClick={handleRefresh}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex justify-center p-6">
            <RefreshCw className="h-6 w-6 animate-spin text-primary" />
          </div>
        ) : matchedCases.length === 0 ? (
          <div className="text-center p-6 text-gray-500">
            No court cases found matching your clients' names.
          </div>
        ) : (
          <div className="space-y-4">
            {matchedCases.map((item, index) => (
              <div key={index} className="border rounded-md p-4">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-medium">{item.title}</h3>
                  <Badge variant="outline">
                    {new Date(item.isoDate || item.pubDate).toLocaleDateString()}
                  </Badge>
                </div>
                <p className="text-sm text-gray-500 mb-3">
                  {item.contentSnippet?.substring(0, 150)}...
                </p>
                <div className="flex justify-between items-center">
                  <Button 
                    variant="secondary" 
                    size="sm" 
                    onClick={() => handleCreateAlert(item)}
                  >
                    Create Alert
                  </Button>
                  <a 
                    href={item.link} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="text-sm flex items-center text-blue-500 hover:underline"
                  >
                    View Case <ExternalLink className="h-3 w-3 ml-1" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default CourtCaseRSSMonitor;