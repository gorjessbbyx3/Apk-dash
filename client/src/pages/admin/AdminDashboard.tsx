import React from "react";
import { useQuery } from "@tanstack/react-query";
import AdminLayout from "@/components/admin/AdminLayout";
import { StatisticCard } from "@/components/ui/statistic-card";
import { DataTable } from "@/components/ui/data-table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"; 
import { 
  Users, 
  CheckCircle, 
  AlertTriangle, 
  Calendar, 
  Bell,
  MapPin, 
  DollarSign,
  MoreVertical,
  ChevronsUpDown,
  Scale
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";
import CourtCaseRSSMonitor from "@/components/admin/CourtCaseRSSMonitor";

const AdminDashboard: React.FC = () => {
  // Fetch recent alerts
  const { data: recentAlerts, isLoading: alertsLoading } = useQuery({
    queryKey: ['/api/alerts/recent'],
  });
  
  // Fetch recent check-ins
  const { data: recentCheckIns, isLoading: checkInsLoading } = useQuery({
    queryKey: ['/api/check-ins'],
  });

  // Fetch dashboard statistics
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['/api/dashboard/stats'],
  });
  
  // Render alert card based on type
  const renderAlertCard = (alert: any) => {
    const getAlertProps = () => {
      switch (alert.alert.type) {
        case 'missed_checkin':
          return {
            icon: <AlertTriangle className="text-red-500" />,
            iconBg: "bg-red-100",
            border: "border-l-4 border-red-500"
          };
        case 'upcoming_court':
          return {
            icon: <Calendar className="text-amber-500" />,
            iconBg: "bg-amber-100",
            border: "border-l-4 border-amber-500"
          };
        case 'payment_received':
          return {
            icon: <DollarSign className="text-primary" />,
            iconBg: "bg-primary-100",
            border: "border-l-4 border-primary"
          };
        default:
          return {
            icon: <Bell className="text-gray-500" />,
            iconBg: "bg-gray-100",
            border: "border-l-4 border-gray-500"
          };
      }
    };
    
    const props = getAlertProps();
    const timeAgo = getTimeAgo(new Date(alert.alert.timestamp));
    
    return (
      <div className={`flex items-center p-4 ${props.border}`}>
        <div className={`p-2 mr-3 ${props.iconBg} rounded-lg`}>
          {props.icon}
        </div>
        <div className="flex-grow">
          <div className="flex items-center justify-between">
            <h3 className="font-medium text-gray-800">
              {getAlertTitle(alert.alert.type)}
            </h3>
            <span className="text-xs text-gray-500">{timeAgo}</span>
          </div>
          <p className="text-sm text-gray-600">{alert.alert.message}</p>
        </div>
        <button className="ml-2 p-2 bg-gray-100 rounded-lg">
          <MoreVertical className="text-gray-500 h-4 w-4" />
        </button>
      </div>
    );
  };
  
  // Helper to get alert title
  const getAlertTitle = (type: string) => {
    switch (type) {
      case 'missed_checkin': return 'Missed Check-in';
      case 'upcoming_court': return 'Upcoming Court Date';
      case 'payment_received': return 'New Payment Receipt';
      case 'outside_zone': return 'Check-in Outside Zone';
      default: return 'Alert';
    }
  };
  
  // Helper to format time ago
  const getTimeAgo = (date: Date) => {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffHrs = Math.floor(diffMs / (1000 * 60 * 60));
    
    if (diffHrs < 1) {
      const diffMins = Math.floor(diffMs / (1000 * 60));
      return `${diffMins} ${diffMins === 1 ? 'minute' : 'minutes'} ago`;
    } else if (diffHrs < 24) {
      return `${diffHrs} ${diffHrs === 1 ? 'hour' : 'hours'} ago`;
    } else {
      const diffDays = Math.floor(diffHrs / 24);
      return `${diffDays} ${diffDays === 1 ? 'day' : 'days'} ago`;
    }
  };
  
  // Format check-in data for the table
  const formatCheckInForTable = (checkIn: any) => {
    const timeString = new Date(checkIn.timestamp).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
    
    const locationShort = checkIn.locationAddress?.split(',')[0] || 'Unknown';
    
    return {
      ...checkIn,
      time: timeString,
      location: locationShort,
      status: checkIn.verified ? 'Verified' : checkIn.isWithinZone ? 'Within Zone' : 'Outside Zone',
    };
  };
  
  const checkInsColumns = [
    {
      key: "user",
      title: "Client",
      render: (value: any, row: any) => (
        <div className="flex items-center">
          <div className="h-8 w-8 rounded-full bg-gray-200 flex items-center justify-center mr-2">
            <User className="h-4 w-4" />
          </div>
          <div className="text-sm font-medium text-gray-900">
            {row.user?.fullName || "Unknown User"}
          </div>
        </div>
      ),
    },
    {
      key: "time",
      title: "Time",
    },
    {
      key: "location",
      title: "Location",
    },
    {
      key: "status",
      title: "Status",
      render: (value: string) => {
        const getStatusBadge = () => {
          switch (value) {
            case 'Verified':
              return <Badge className="bg-emerald-100 text-emerald-600 hover:bg-emerald-200">{value}</Badge>;
            case 'Within Zone':
              return <Badge className="bg-blue-100 text-blue-600 hover:bg-blue-200">{value}</Badge>;
            case 'Outside Zone':
              return <Badge className="bg-amber-100 text-amber-600 hover:bg-amber-200">{value}</Badge>;
            default:
              return <Badge variant="outline">{value}</Badge>;
          }
        };
        
        return getStatusBadge();
      },
    },
  ];
  
  return (
    <AdminLayout title="Dashboard Overview">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <StatisticCard
          title="Total Clients"
          value={statsLoading ? "..." : (stats?.totalClients || "0")}
          icon={<Users className="h-5 w-5 text-primary" />}
          iconBgColor="bg-primary/10"
          percentage={stats?.clientsGrowth || 0}
          trend={stats?.clientsGrowth >= 0 ? "up" : "down"}
          trendText="from last month"
        />
        <StatisticCard
          title="Compliance Rate"
          value={statsLoading ? "..." : `${stats?.complianceRate || 0}%`}
          icon={<CheckCircle className="h-5 w-5 text-emerald-500" />}
          iconBgColor="bg-emerald-100"
          percentage={stats?.complianceChange || 0}
          trend={stats?.complianceChange >= 0 ? "up" : "down"}
          trendText="from last month"
        />
        <StatisticCard
          title="Missed Check-ins"
          value={statsLoading ? "..." : (stats?.missedCheckIns || "0")}
          icon={<AlertTriangle className="h-5 w-5 text-red-500" />}
          iconBgColor="bg-red-100"
          percentage={stats?.missedCheckInsChange || 0}
          trend={stats?.missedCheckInsChange <= 0 ? "up" : "down"}
          trendText="from yesterday"
        />
        <StatisticCard
          title="Upcoming Court Dates"
          value={statsLoading ? "..." : (stats?.upcomingCourtDates || "0")}
          icon={<Calendar className="h-5 w-5 text-amber-500" />}
          iconBgColor="bg-amber-100"
          trendText="within next week"
        />
      </div>
      
      {/* Alerts Section */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-gray-800">Recent Alerts</h2>
          <Button variant="link" className="text-primary">
            View All
          </Button>
        </div>
        
        <Card className="overflow-hidden">
          <CardContent className="p-0">
            {alertsLoading ? (
              <div className="p-8 text-center text-gray-500">
                Loading alerts...
              </div>
            ) : recentAlerts && recentAlerts.length > 0 ? (
              <div className="divide-y divide-gray-100">
                {recentAlerts.map((alert: any, index: number) => (
                  <div key={index}>
                    {renderAlertCard(alert)}
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center text-gray-500">
                No alerts to display
              </div>
            )}
          </CardContent>
        </Card>
      </div>
      
      {/* Client Compliance and Recent Check-ins */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Client Compliance Chart */}
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">Client Compliance</CardTitle>
              <Select defaultValue="7">
                <SelectTrigger className="w-[140px]">
                  <SelectValue placeholder="Time period" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7">Last 7 days</SelectItem>
                  <SelectItem value="30">Last 30 days</SelectItem>
                  <SelectItem value="90">Last 90 days</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
              <div className="text-center">
                <div className="inline-block h-40 w-40 relative">
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-3xl font-bold text-emerald-500">
                      {statsLoading ? "..." : `${stats?.complianceRate || 0}%`}
                    </div>
                  </div>
                  <svg viewBox="0 0 36 36" className="h-full w-full">
                    <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="#E5E7EB" strokeWidth="3" />
                    <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="#10B981" strokeWidth="3" strokeDasharray={`${stats?.complianceRate || 0}, 100`} />
                  </svg>
                </div>
                <div className="mt-2 grid grid-cols-3 gap-2 text-xs">
                  <div className="flex items-center justify-center">
                    <span className="w-3 h-3 bg-emerald-500 rounded-full mr-1"></span>
                    <span>Compliant</span>
                  </div>
                  <div className="flex items-center justify-center">
                    <span className="w-3 h-3 bg-amber-500 rounded-full mr-1"></span>
                    <span>At Risk</span>
                  </div>
                  <div className="flex items-center justify-center">
                    <span className="w-3 h-3 bg-red-500 rounded-full mr-1"></span>
                    <span>Non-compliant</span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        {/* Recent Check-ins */}
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">Recent Check-ins</CardTitle>
              <Button variant="link" className="text-primary">
                View All
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {checkInsLoading ? (
              <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
                <p className="text-gray-500">Loading check-ins...</p>
              </div>
            ) : recentCheckIns && recentCheckIns.length > 0 ? (
              <div className="h-64 overflow-y-auto rounded-lg">
                <DataTable 
                  columns={checkInsColumns}
                  data={recentCheckIns.map(formatCheckInForTable)}
                />
              </div>
            ) : (
              <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
                <p className="text-gray-500">No recent check-ins</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
      
      {/* Court Case RSS Monitor */}
      <div className="mt-6">
        <CourtCaseRSSMonitor />
      </div>
    </AdminLayout>
  );
};

function User(props: any) {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      width="24" 
      height="24" 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round"
      {...props}
    >
      <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}

export default AdminDashboard;
