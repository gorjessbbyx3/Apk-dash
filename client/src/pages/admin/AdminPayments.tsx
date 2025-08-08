
import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import AdminLayout from "@/components/admin/AdminLayout";
import { DataTable } from "@/components/ui/data-table";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DollarSign,
  CreditCard,
  CheckCircle,
  Clock,
  AlertTriangle,
  Eye,
  Download,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { StatisticCard } from "@/components/ui/statistic-card";

const AdminPayments: React.FC = () => {
  const [selectedTab, setSelectedTab] = useState("all");
  const [selectedPayment, setSelectedPayment] = useState<any>(null);
  const [receiptDialogOpen, setReceiptDialogOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  // Fetch payments
  const { data: payments, isLoading } = useQuery({
    queryKey: ['/api/payments'],
    queryFn: async () => {
      const users = await fetch('/api/users').then(res => res.json());
      const allPayments = await Promise.all(
        users.map(async (user: any) => {
          const userPayments = await fetch(`/api/users/${user.id}/payments`).then(res => res.json());
          return userPayments.map((payment: any) => ({
            ...payment,
            user: {
              id: user.id,
              fullName: user.fullName,
              username: user.username,
              bondId: user.bondId
            }
          }));
        })
      );
      return allPayments.flat().sort((a, b) => new Date(b.paymentDate).getTime() - new Date(a.paymentDate).getTime());
    },
  });

  // Update payment status mutation
  const updateStatusMutation = useMutation({
    mutationFn: async ({ paymentId, status }: { paymentId: number; status: string }) => {
      const response = await fetch(`/api/payments/${paymentId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status }),
      });

      if (!response.ok) {
        throw new Error('Failed to update payment status');
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/payments'] });
      toast({
        title: "Status Updated",
        description: "Payment status has been updated successfully.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Update Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "verified":
        return <Badge className="bg-emerald-100 text-emerald-600 hover:bg-emerald-200">Verified</Badge>;
      case "pending":
        return <Badge className="bg-amber-100 text-amber-600 hover:bg-amber-200">Pending</Badge>;
      case "rejected":
        return <Badge className="bg-red-100 text-red-600 hover:bg-red-200">Rejected</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const handleViewReceipt = (payment: any) => {
    setSelectedPayment(payment);
    setReceiptDialogOpen(true);
  };

  const handleStatusChange = (paymentId: number, newStatus: string) => {
    updateStatusMutation.mutate({ paymentId, status: newStatus });
  };

  const paymentsColumns = [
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
            <div className="text-xs text-gray-500">Bond ID: {row.user?.bondId || "N/A"}</div>
          </div>
        </div>
      ),
    },
    {
      key: "amount",
      title: "Amount",
      render: (value: number) => (
        <div className="text-sm font-medium">${value.toFixed(2)}</div>
      ),
    },
    {
      key: "paymentDate",
      title: "Date",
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
      key: "paymentMethod",
      title: "Method",
      render: (value: string) => (
        <div className="text-sm">{value}</div>
      ),
    },
    {
      key: "status",
      title: "Status",
      render: (value: string, row: any) => (
        <div className="flex items-center space-x-2">
          {getStatusBadge(value)}
          {value === 'pending' && (
            <Select
              value={value}
              onValueChange={(newStatus) => handleStatusChange(row.id, newStatus)}
              disabled={updateStatusMutation.isPending}
            >
              <SelectTrigger className="w-24 h-8">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="verified">Verified</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
          )}
        </div>
      ),
    },
    {
      key: "receipt",
      title: "Receipt",
      render: (value: any, row: any) => (
        <Button 
          variant="outline" 
          size="sm" 
          className="flex items-center"
          onClick={() => handleViewReceipt(row)}
          disabled={!row.receiptImageUrl}
        >
          <Eye className="h-4 w-4 mr-1" />
          {row.receiptImageUrl ? "View" : "No Receipt"}
        </Button>
      ),
    },
  ];
  
  // Calculate payment statistics
  const paymentStats = React.useMemo(() => {
    if (!payments) return {
      total: 0,
      verified: 0,
      pending: 0,
      totalAmount: 0,
    };
    
    const total = payments.length;
    const verified = payments.filter((p: any) => p.status === "verified").length;
    const pending = payments.filter((p: any) => p.status === "pending").length;
    const totalAmount = payments.reduce((sum: number, p: any) => sum + parseFloat(p.amount), 0);
    
    return { total, verified, pending, totalAmount };
  }, [payments]);

  // Filter payments based on selected tab
  const filteredPayments = React.useMemo(() => {
    if (!payments) return [];
    
    switch (selectedTab) {
      case "pending":
        return payments.filter((payment: any) => payment.status === "pending");
      case "verified":
        return payments.filter((payment: any) => payment.status === "verified");
      case "rejected":
        return payments.filter((payment: any) => payment.status === "rejected");
      default:
        return payments;
    }
  }, [payments, selectedTab]);
  
  return (
    <AdminLayout title="Payment Management">
      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <StatisticCard
          title="Total Payments"
          value={paymentStats.total.toString()}
          icon={<CreditCard className="h-5 w-5 text-blue-500" />}
          iconBgColor="bg-blue-100"
          trendText="all time"
        />
        <StatisticCard
          title="Total Amount"
          value={`$${paymentStats.totalAmount.toFixed(2)}`}
          icon={<DollarSign className="h-5 w-5 text-emerald-500" />}
          iconBgColor="bg-emerald-100"
          trendText="collected"
        />
        <StatisticCard
          title="Verified"
          value={paymentStats.verified.toString()}
          icon={<CheckCircle className="h-5 w-5 text-emerald-500" />}
          iconBgColor="bg-emerald-100"
          percentage={paymentStats.total > 0 ? Math.round((paymentStats.verified / paymentStats.total) * 100) : 0}
          trend="up"
          trendText="success rate"
        />
        <StatisticCard
          title="Pending Review"
          value={paymentStats.pending.toString()}
          icon={<Clock className="h-5 w-5 text-amber-500" />}
          iconBgColor="bg-amber-100"
          trendText="awaiting verification"
        />
      </div>

      {/* Payments Table */}
      <Card>
        <CardHeader>
          <CardTitle>Payment Records</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs value={selectedTab} onValueChange={setSelectedTab} className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="all">All ({paymentStats.total})</TabsTrigger>
              <TabsTrigger value="pending">Pending ({paymentStats.pending})</TabsTrigger>
              <TabsTrigger value="verified">Verified ({paymentStats.verified})</TabsTrigger>
              <TabsTrigger value="rejected">Rejected</TabsTrigger>
            </TabsList>
            
            <TabsContent value={selectedTab} className="mt-4">
              {isLoading ? (
                <div className="flex items-center justify-center h-64">
                  <p className="text-gray-500">Loading payments...</p>
                </div>
              ) : filteredPayments.length > 0 ? (
                <DataTable 
                  columns={paymentsColumns}
                  data={filteredPayments}
                />
              ) : (
                <div className="flex items-center justify-center h-64">
                  <p className="text-gray-500">No payments found for the selected filter</p>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Receipt Dialog */}
      <Dialog open={receiptDialogOpen} onOpenChange={setReceiptDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Payment Receipt</DialogTitle>
          </DialogHeader>
          {selectedPayment && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="font-medium">Client:</span> {selectedPayment.user?.fullName}
                </div>
                <div>
                  <span className="font-medium">Amount:</span> ${selectedPayment.amount}
                </div>
                <div>
                  <span className="font-medium">Date:</span> {new Date(selectedPayment.paymentDate).toLocaleDateString()}
                </div>
                <div>
                  <span className="font-medium">Method:</span> {selectedPayment.paymentMethod}
                </div>
                <div>
                  <span className="font-medium">Status:</span> {getStatusBadge(selectedPayment.status)}
                </div>
              </div>
              
              {selectedPayment.receiptImageUrl ? (
                <div className="border rounded-lg p-4">
                  <img 
                    src={selectedPayment.receiptImageUrl} 
                    alt="Payment Receipt" 
                    className="max-w-full h-auto rounded"
                  />
                  <div className="mt-2 flex justify-end">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => window.open(selectedPayment.receiptImageUrl, '_blank')}
                    >
                      <Download className="h-4 w-4 mr-2" />
                      Download
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                  <AlertTriangle className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                  <p className="text-gray-500">No receipt image available</p>
                </div>
              )}

              {selectedPayment.notes && (
                <div>
                  <span className="font-medium">Notes:</span>
                  <p className="mt-1 text-sm text-gray-600">{selectedPayment.notes}</p>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
};

export default AdminPayments;
