
import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import AdminLayout from "@/components/admin/AdminLayout";
import { DataTable } from "@/components/ui/data-table";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Users,
  Search,
  Phone,
  Mail,
  MapPin,
  Calendar,
  CreditCard,
  Eye,
  AlertTriangle,
  CheckCircle,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { StatisticCard } from "@/components/ui/statistic-card";

const AdminClients: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedClient, setSelectedClient] = useState<any>(null);
  const [clientDetailOpen, setClientDetailOpen] = useState(false);
  const { toast } = useToast();
  
  // Fetch users (clients)
  const { data: users, isLoading: usersLoading } = useQuery({
    queryKey: ['/api/users'],
  });

  // Filter clients only
  const clients = React.useMemo(() => {
    if (!users) return [];
    return users.filter((user: any) => user.role === 'client');
  }, [users]);

  // Search functionality
  const filteredClients = React.useMemo(() => {
    if (!searchTerm) return clients;
    
    return clients.filter((client: any) =>
      client.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.bondId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.email.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [clients, searchTerm]);

  // Fetch additional data for selected client
  const { data: clientCheckIns } = useQuery({
    queryKey: ['/api/users', selectedClient?.id, 'check-ins'],
    enabled: !!selectedClient,
  });

  const { data: clientPayments } = useQuery({
    queryKey: ['/api/users', selectedClient?.id, 'payments'],
    enabled: !!selectedClient,
  });

  const { data: clientCourtDates } = useQuery({
    queryKey: ['/api/users', selectedClient?.id, 'court-dates'],
    enabled: !!selectedClient,
  });

  const { data: clientAlerts } = useQuery({
    queryKey: ['/api/users', selectedClient?.id, 'alerts'],
    enabled: !!selectedClient,
  });

  const handleViewClient = (client: any) => {
    setSelectedClient(client);
    setClientDetailOpen(true);
  };

  const getComplianceStatus = (client: any) => {
    // This would be calculated based on check-ins, court dates, etc.
    // For now, using a simple random status for demo
    const statuses = ['compliant', 'at-risk', 'non-compliant'];
    return statuses[client.id % 3];
  };

  const getComplianceBadge = (status: string) => {
    switch (status) {
      case 'compliant':
        return <Badge className="bg-emerald-100 text-emerald-600">Compliant</Badge>;
      case 'at-risk':
        return <Badge className="bg-amber-100 text-amber-600">At Risk</Badge>;
      case 'non-compliant':
        return <Badge className="bg-red-100 text-red-600">Non-Compliant</Badge>;
      default:
        return <Badge variant="outline">Unknown</Badge>;
    }
  };

  const clientsColumns = [
    {
      key: "profile",
      title: "Client",
      render: (value: any, row: any) => (
        <div className="flex items-center">
          <Avatar className="h-12 w-12 mr-3">
            <AvatarFallback className="bg-primary text-white">
              {row.fullName ? row.fullName.split(" ").map((n: string) => n[0]).join("") : "?"}
            </AvatarFallback>
          </Avatar>
          <div>
            <div className="text-sm font-medium text-gray-900">{row.fullName}</div>
            <div className="text-xs text-gray-500">{row.username}</div>
            <div className="text-xs text-gray-500">Bond ID: {row.bondId}</div>
          </div>
        </div>
      ),
    },
    {
      key: "email",
      title: "Contact",
      render: (value: string, row: any) => (
        <div className="space-y-1">
          <div className="flex items-center text-sm">
            <Mail className="h-3 w-3 mr-1 text-gray-400" />
            {value}
          </div>
          {row.phoneNumber && (
            <div className="flex items-center text-sm text-gray-600">
              <Phone className="h-3 w-3 mr-1 text-gray-400" />
              {row.phoneNumber}
            </div>
          )}
        </div>
      ),
    },
    {
      key: "compliance",
      title: "Compliance Status",
      render: (value: any, row: any) => getComplianceBadge(getComplianceStatus(row)),
    },
    {
      key: "actions",
      title: "Actions",
      render: (value: any, row: any) => (
        <Button
          variant="outline"
          size="sm"
          onClick={() => handleViewClient(row)}
          className="flex items-center"
        >
          <Eye className="h-4 w-4 mr-1" />
          View Details
        </Button>
      ),
    },
  ];

  // Calculate client statistics
  const clientStats = React.useMemo(() => {
    const total = clients.length;
    const compliant = clients.filter(client => getComplianceStatus(client) === 'compliant').length;
    const atRisk = clients.filter(client => getComplianceStatus(client) === 'at-risk').length;
    const nonCompliant = clients.filter(client => getComplianceStatus(client) === 'non-compliant').length;
    
    return { total, compliant, atRisk, nonCompliant };
  }, [clients]);

  return (
    <AdminLayout title="Client Management">
      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <StatisticCard
          title="Total Clients"
          value={clientStats.total.toString()}
          icon={<Users className="h-5 w-5 text-blue-500" />}
          iconBgColor="bg-blue-100"
          trendText="active clients"
        />
        <StatisticCard
          title="Compliant"
          value={clientStats.compliant.toString()}
          icon={<CheckCircle className="h-5 w-5 text-emerald-500" />}
          iconBgColor="bg-emerald-100"
          percentage={clientStats.total > 0 ? Math.round((clientStats.compliant / clientStats.total) * 100) : 0}
          trend="up"
          trendText="compliance rate"
        />
        <StatisticCard
          title="At Risk"
          value={clientStats.atRisk.toString()}
          icon={<AlertTriangle className="h-5 w-5 text-amber-500" />}
          iconBgColor="bg-amber-100"
          trendText="needs attention"
        />
        <StatisticCard
          title="Non-Compliant"
          value={clientStats.nonCompliant.toString()}
          icon={<AlertTriangle className="h-5 w-5 text-red-500" />}
          iconBgColor="bg-red-100"
          trendText="urgent action needed"
        />
      </div>

      {/* Search and Client List */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Client Directory</CardTitle>
            <div className="flex items-center space-x-2">
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search clients..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8 w-64"
                />
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {usersLoading ? (
            <div className="flex items-center justify-center h-64">
              <p className="text-gray-500">Loading clients...</p>
            </div>
          ) : filteredClients.length > 0 ? (
            <DataTable 
              columns={clientsColumns}
              data={filteredClients}
            />
          ) : (
            <div className="flex items-center justify-center h-64">
              <p className="text-gray-500">
                {searchTerm ? "No clients found matching your search" : "No clients found"}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Client Detail Dialog */}
      <Dialog open={clientDetailOpen} onOpenChange={setClientDetailOpen}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>Client Details</DialogTitle>
          </DialogHeader>
          {selectedClient && (
            <div className="space-y-6">
              {/* Client Info */}
              <div className="grid grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Personal Information</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-center">
                      <Avatar className="h-16 w-16 mr-4">
                        <AvatarFallback className="bg-primary text-white text-lg">
                          {selectedClient.fullName.split(" ").map((n: string) => n[0]).join("")}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <h3 className="font-semibold text-lg">{selectedClient.fullName}</h3>
                        <p className="text-gray-600">@{selectedClient.username}</p>
                        <p className="text-sm text-gray-500">Bond ID: {selectedClient.bondId}</p>
                      </div>
                    </div>
                    
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center">
                        <Mail className="h-4 w-4 mr-2 text-gray-400" />
                        {selectedClient.email}
                      </div>
                      {selectedClient.phoneNumber && (
                        <div className="flex items-center">
                          <Phone className="h-4 w-4 mr-2 text-gray-400" />
                          {selectedClient.phoneNumber}
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Compliance Status</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span>Overall Status:</span>
                        {getComplianceBadge(getComplianceStatus(selectedClient))}
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div className="text-center p-3 bg-blue-50 rounded">
                          <div className="text-lg font-semibold text-blue-600">
                            {clientCheckIns?.length || 0}
                          </div>
                          <div className="text-gray-600">Check-ins</div>
                        </div>
                        <div className="text-center p-3 bg-green-50 rounded">
                          <div className="text-lg font-semibold text-green-600">
                            {clientPayments?.length || 0}
                          </div>
                          <div className="text-gray-600">Payments</div>
                        </div>
                        <div className="text-center p-3 bg-amber-50 rounded">
                          <div className="text-lg font-semibold text-amber-600">
                            {clientCourtDates?.length || 0}
                          </div>
                          <div className="text-gray-600">Court Dates</div>
                        </div>
                        <div className="text-center p-3 bg-red-50 rounded">
                          <div className="text-lg font-semibold text-red-600">
                            {clientAlerts?.length || 0}
                          </div>
                          <div className="text-gray-600">Alerts</div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Recent Activity */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Recent Activity</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {clientCheckIns?.slice(0, 5).map((checkIn: any, index: number) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded">
                        <div className="flex items-center">
                          <MapPin className="h-4 w-4 mr-2 text-gray-400" />
                          <span className="text-sm">Check-in at {checkIn.locationAddress?.split(',')[0] || 'Unknown location'}</span>
                        </div>
                        <span className="text-xs text-gray-500">
                          {new Date(checkIn.timestamp).toLocaleDateString()}
                        </span>
                      </div>
                    ))}
                    
                    {clientPayments?.slice(0, 3).map((payment: any, index: number) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded">
                        <div className="flex items-center">
                          <CreditCard className="h-4 w-4 mr-2 text-gray-400" />
                          <span className="text-sm">Payment of ${payment.amount}</span>
                        </div>
                        <span className="text-xs text-gray-500">
                          {new Date(payment.paymentDate).toLocaleDateString()}
                        </span>
                      </div>
                    ))}

                    {(!clientCheckIns?.length && !clientPayments?.length) && (
                      <p className="text-gray-500 text-center py-4">No recent activity</p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
};

export default AdminClients;
