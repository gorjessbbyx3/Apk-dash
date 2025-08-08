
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
      },
    },
    {
      key: "locationAddress",
      title: "Location",
      render: (value: string) => (
        <div className="flex items-center">
          <MapPin className="h-4 w-4 text-gray-400 mr-1" />
          <span className="text-sm">{value ? value.split(',')[0] : "Unknown"}</span>
        </div>
      ),
    },
    {
      key: "verificationMethod",
      title: "Verification",
      render: (value: string) => (
        <Badge variant="outline" className="capitalize">
          {value}
        </Badge>
      ),
    },
    {
      key: "status",
      title: "Status",
      render: (value: any, row: any) => {
        if (row.verified) {
          return <Badge className="bg-emerald-100 text-emerald-600 hover:bg-emerald-200">Verified</Badge>;
        } else if (row.isWithinZone) {
          return <Badge className="bg-blue-100 text-blue-600 hover:bg-blue-200">Within Zone</Badge>;
        } else {
          return <Badge className="bg-amber-100 text-amber-600 hover:bg-amber-200">Outside Zone</Badge>;
        }
      },
    },
  ];

  // Filter check-ins based on selected tab
  const filteredCheckIns = React.useMemo(() => {
    if (!checkIns) return [];
    
    switch (selectedTab) {
      case "verified":
        return checkIns.filter((checkIn: any) => checkIn.verified);
      case "within-zone":
        return checkIns.filter((checkIn: any) => checkIn.isWithinZone && !checkIn.verified);
      case "outside-zone":
        return checkIns.filter((checkIn: any) => !checkIn.isWithinZone);
      default:
        return checkIns;
    }
  }, [checkIns, selectedTab]);

  // Calculate statistics
  const checkInStats = React.useMemo(() => {
    if (!checkIns) return {
      total: 0,
      verified: 0,
      withinZone: 0,
      outsideZone: 0,
    };
    
    const total = checkIns.length;
    const verified = checkIns.filter((ci: any) => ci.verified).length;
    const withinZone = checkIns.filter((ci: any) => ci.isWithinZone && !ci.verified).length;
    const outsideZone = checkIns.filter((ci: any) => !ci.isWithinZone).length;
    
    return { total, verified, withinZone, outsideZone };
  }, [checkIns]);

  return (
    <AdminLayout title="Check-in Management">
      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <StatisticCard
          title="Total Check-ins"
          value={checkInStats.total.toString()}
          icon={<MapPin className="h-5 w-5 text-blue-500" />}
          iconBgColor="bg-blue-100"
          trendText="today"
        />
        <StatisticCard
          title="Verified"
          value={checkInStats.verified.toString()}
          icon={<CheckCircle className="h-5 w-5 text-emerald-500" />}
          iconBgColor="bg-emerald-100"
          percentage={checkInStats.total > 0 ? Math.round((checkInStats.verified / checkInStats.total) * 100) : 0}
          trend="up"
          trendText="compliance rate"
        />
        <StatisticCard
          title="Within Zone"
          value={checkInStats.withinZone.toString()}
          icon={<CheckCircle className="h-5 w-5 text-blue-500" />}
          iconBgColor="bg-blue-100"
          trendText="pending verification"
        />
        <StatisticCard
          title="Outside Zone"
          value={checkInStats.outsideZone.toString()}
          icon={<AlertTriangle className="h-5 w-5 text-amber-500" />}
          iconBgColor="bg-amber-100"
          trendText="requires attention"
        />
      </div>

      {/* Check-ins Table */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Check-ins</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs value={selectedTab} onValueChange={setSelectedTab} className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="all">All ({checkInStats.total})</TabsTrigger>
              <TabsTrigger value="verified">Verified ({checkInStats.verified})</TabsTrigger>
              <TabsTrigger value="within-zone">Within Zone ({checkInStats.withinZone})</TabsTrigger>
              <TabsTrigger value="outside-zone">Outside Zone ({checkInStats.outsideZone})</TabsTrigger>
            </TabsList>
            
            <TabsContent value={selectedTab} className="mt-4">
              {isLoading ? (
                <div className="flex items-center justify-center h-64">
                  <p className="text-gray-500">Loading check-ins...</p>
                </div>
              ) : filteredCheckIns.length > 0 ? (
                <DataTable 
                  columns={checkInsColumns}
                  data={filteredCheckIns}
                />
              ) : (
                <div className="flex items-center justify-center h-64">
                  <p className="text-gray-500">No check-ins found for the selected filter</p>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Map View Placeholder */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Check-in Locations</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64 bg-gray-50 rounded-lg flex items-center justify-center">
            <div className="text-center">
              <Calendar className="h-12 w-12 mx-auto text-gray-400 mb-3" />
              <p className="text-sm text-gray-500">Map view coming soon</p>
              <p className="text-xs text-gray-400 mt-1">Visualize check-in locations on an interactive map</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </AdminLayout>
  );
};

export default AdminCheckIns;
