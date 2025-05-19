import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import AdminLayout from "@/components/admin/AdminLayout";
import { DataTable } from "@/components/ui/data-table";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  MapPin,
  CheckCircle,
  AlertTriangle,
  Calendar,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { StatisticCard } from "@/components/ui/statistic-card";

const AdminCheckIns: React.FC = () => {
  const [selectedTab, setSelectedTab] = useState("all");
  const { toast } = useToast();
  
  // Fetch check-ins
  const { data: checkIns, isLoading } = useQuery({
    queryKey: ['/api/check-ins', { limit: 50 }],
    refetchInterval: 5000, // Refetch every 5 seconds for live updates
  });
  
  const checkInsColumns = [
    {
      key: "user",
      title: "Client",
      render: (value: any, row: any) => (
        <div className="flex items-center">
          <Avatar className="h-10 w-10 mr-3">
            <AvatarFallback className="bg-gray-200 text-gray-600">
              {row.user?.fullName ? row.user.fullName.split(" ").map((n: string) => n[0]).join("") : "?"}
            </AvatarFallback>
          </Avatar>
          <div>
            <div className="text-sm font-medium text-gray-900">{row.user?.fullName || "Unknown User"}</div>
            <div className="text-xs text-gray-500">{row.user?.username || ""}</div>
          </div>
        </div>
      ),
    },
    {
      key: "timestamp",
      title: "Date & Time",
      render: (value: string) => {
        const date = new Date(value);
        return (
          <div>
            <div className="text-sm font-medium">
              {date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
            </div>
            <div className="text-xs text-gray-500">
              {date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })}
            </div>
          </div>
        );
      }
    },
    {
      key: "locationAddress",
      title: "Location",
      render: (value: string) => (
        <div className="text-sm">{value || "Unknown Location"}</div>
      ),
    },
    {
      key: "verificationMethod",
      title: "Verification",
      render: (value: string) => (
        <div className="text-sm capitalize">{value}</div>
      ),
    },
    {
      key: "status",
      title: "Status",
      render: (value: any, row: any) => {
        let badgeType;
        let badgeText;
        
        if (!row.verified) {
          badgeType = "bg-red-100 text-red-600 hover:bg-red-200";
          badgeText = "Failed";
        } else if (row.isWithinZone) {
          badgeType = "bg-emerald-100 text-emerald-600 hover:bg-emerald-200";
          badgeText = "Verified";
        } else {
          badgeType = "bg-amber-100 text-amber-600 hover:bg-amber-200";
          badgeText = "Outside Zone";
        }
        
        return <Badge className={badgeType}>{badgeText}</Badge>;
      },
    },
  ];
  
  // Process the data based on the selected tab
  const filteredCheckIns = React.useMemo(() => {
    if (!checkIns) return [];
    
    const processed = checkIns.map((checkIn: any) => ({
      ...checkIn,
      status: checkIn.verified ? (checkIn.isWithinZone ? "verified" : "outside-zone") : "failed"
    }));
    
    switch (selectedTab) {
      case "verified":
        return processed.filter((checkIn: any) => checkIn.verified && checkIn.isWithinZone);
      case "issues":
        return processed.filter((checkIn: any) => !checkIn.verified || !checkIn.isWithinZone);
      case "missed":
        // In a real app, this would return clients who haven't checked in
        return [];
      default:
        return processed;
    }
  }, [checkIns, selectedTab]);
  
  const handleViewDetails = (checkIn: any) => {
    toast({
      title: "Check-in Details",
      description: `Viewing details for check-in by ${checkIn.user?.fullName || 'Unknown User'} at ${new Date(checkIn.timestamp).toLocaleString()}`,
    });
  };
  
  // Calculate check-in statistics
  const stats = React.useMemo(() => {
    if (!checkIns) return {
      total: 0,
      verified: 0,
      outside: 0,
      failed: 0,
    };
    
    const total = checkIns.length;
    const verified = checkIns.filter((c: any) => c.verified && c.isWithinZone).length;
    const outside = checkIns.filter((c: any) => c.verified && !c.isWithinZone).length;
    const failed = checkIns.filter((c: any) => !c.verified).length;
    
    return { total, verified, outside, failed };
  }, [checkIns]);
  
  return (
    <AdminLayout title="Check-in Management">
      <div className="mb-6">
        <p className="text-gray-500">Monitor client check-ins and compliance</p>
      </div>
      
      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <StatisticCard
          title="Total Check-ins"
          value={stats.total}
          icon={<MapPin className="h-5 w-5 text-primary" />}
          iconBgColor="bg-primary/10"
          trendText="past 30 days"
        />
        <StatisticCard
          title="Verified Check-ins"
          value={stats.verified}
          icon={<CheckCircle className="h-5 w-5 text-emerald-500" />}
          iconBgColor="bg-emerald-100"
          percentage={stats.total > 0 ? Math.round((stats.verified / stats.total) * 100) : 0}
          trend="up"
          trendText="success rate"
        />
        <StatisticCard
          title="Outside Zone"
          value={stats.outside}
          icon={<MapPin className="h-5 w-5 text-amber-500" />}
          iconBgColor="bg-amber-100"
          percentage={stats.total > 0 ? Math.round((stats.outside / stats.total) * 100) : 0}
          trend="neutral"
        />
        <StatisticCard
          title="Failed Verifications"
          value={stats.failed}
          icon={<AlertTriangle className="h-5 w-5 text-red-500" />}
          iconBgColor="bg-red-100"
          percentage={stats.total > 0 ? Math.round((stats.failed / stats.total) * 100) : 0}
          trend={stats.failed > 0 ? "down" : "neutral"}
        />
      </div>
      
      {/* Tabs for different check-in views */}
      <Card className="mb-6">
        <CardHeader className="pb-2">
          <CardTitle>Check-in Records</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="all" onValueChange={setSelectedTab}>
            <TabsList className="mb-4">
              <TabsTrigger value="all">All Check-ins</TabsTrigger>
              <TabsTrigger value="verified">Verified</TabsTrigger>
              <TabsTrigger value="issues">Issues</TabsTrigger>
              <TabsTrigger value="missed">Missed</TabsTrigger>
            </TabsList>
            
            <TabsContent value={selectedTab}>
              {isLoading ? (
                <div className="text-center py-8">Loading check-ins...</div>
              ) : (
                <DataTable
                  columns={checkInsColumns}
                  data={filteredCheckIns}
                  onRowClick={handleViewDetails}
                  filterOptions={[
                    {
                      key: "verificationMethod",
                      options: [
                        { label: "Face ID", value: "face" },
                        { label: "Fingerprint", value: "fingerprint" },
                      ],
                      placeholder: "Verification Method",
                    },
                  ]}
                  searchPlaceholder="Search check-ins..."
                />
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
      
      {/* Check-in Compliance Calendar */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle>Check-in Compliance Calendar</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
            <div className="text-center">
              <Calendar className="h-12 w-12 mx-auto text-gray-400 mb-3" />
              <p className="text-sm text-gray-500">Calendar view coming soon</p>
              <p className="text-xs text-gray-400 mt-1">Track check-in compliance over time</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </AdminLayout>
  );
};

export default AdminCheckIns;
