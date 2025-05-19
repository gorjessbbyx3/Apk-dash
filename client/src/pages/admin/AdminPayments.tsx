import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import AdminLayout from "@/components/admin/AdminLayout";
import { DataTable } from "@/components/ui/data-table";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  DollarSign,
  CheckCircle,
  XCircle,
  FileText,
  Calendar,
  Download,
  Eye,
} from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

const AdminPayments: React.FC = () => {
  const [selectedPayment, setSelectedPayment] = useState<any>(null);
  const [viewImageDialog, setViewImageDialog] = useState(false);
  const { toast } = useToast();
  
  // Fetch payments
  const { data: payments, isLoading } = useQuery({
    queryKey: ['/api/payments'],
  });
  
  const handleViewReceipt = (payment: any) => {
    setSelectedPayment(payment);
    setViewImageDialog(true);
  };
  
  const handleUpdateStatus = async (paymentId: number, status: string) => {
    try {
      await apiRequest("PATCH", `/api/payments/${paymentId}/status`, { status });
      
      queryClient.invalidateQueries({ queryKey: ['/api/payments'] });
      
      toast({
        title: "Payment status updated",
        description: `Payment has been marked as ${status}`,
        variant: "default",
      });
      
      setViewImageDialog(false);
    } catch (error) {
      console.error("Failed to update payment status:", error);
      toast({
        title: "Update failed",
        description: "Could not update payment status. Please try again.",
        variant: "destructive",
      });
    }
  };
  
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
  
  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };
  
  // Payment columns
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
            <div className="text-xs text-gray-500">Bond #{row.user?.bondId || "Unknown"}</div>
          </div>
        </div>
      ),
    },
    {
      key: "amount",
      title: "Amount",
      render: (value: number) => (
        <div className="font-medium">{formatCurrency(value)}</div>
      ),
    },
    {
      key: "paymentDate",
      title: "Payment Date",
      render: (value: string) => {
        const date = new Date(value);
        return (
          <div>
            <div className="text-sm font-medium">
              {date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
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
      render: (value: string) => getStatusBadge(value),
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
        >
          <Eye className="h-4 w-4 mr-1" />
          View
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
    
    const processed = Array.isArray(payments) ? payments : [];
    
    const total = processed.length;
    const verified = processed.filter(p => p.status === "verified").length;
    const pending = processed.filter(p => p.status === "pending").length;
    const totalAmount = processed.reduce((sum, p) => sum + parseFloat(p.amount), 0);
    
    return { total, verified, pending, totalAmount };
  }, [payments]);
  
  return (
    <AdminLayout title="Payment Management">
      <div className="mb-6">
        <p className="text-gray-500">Track and verify client payment records</p>
      </div>
      
      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Total Payments</p>
                <h2 className="text-2xl font-bold text-gray-800">{paymentStats.total}</h2>
              </div>
              <div className="p-3 rounded-full bg-primary/10">
                <DollarSign className="h-5 w-5 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Total Amount</p>
                <h2 className="text-2xl font-bold text-gray-800">
                  {formatCurrency(paymentStats.totalAmount)}
                </h2>
              </div>
              <div className="p-3 rounded-full bg-emerald-100">
                <DollarSign className="h-5 w-5 text-emerald-500" />
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Verified Payments</p>
                <h2 className="text-2xl font-bold text-emerald-500">{paymentStats.verified}</h2>
              </div>
              <div className="p-3 rounded-full bg-emerald-100">
                <CheckCircle className="h-5 w-5 text-emerald-500" />
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Pending Verification</p>
                <h2 className="text-2xl font-bold text-amber-500">{paymentStats.pending}</h2>
              </div>
              <div className="p-3 rounded-full bg-amber-100">
                <FileText className="h-5 w-5 text-amber-500" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
      
      {/* Payments Table */}
      {isLoading ? (
        <div className="text-center py-8">Loading payments...</div>
      ) : (
        <DataTable
          columns={paymentsColumns}
          data={payments || []}
          title="Payment Records"
          filterOptions={[
            {
              key: "status",
              options: [
                { label: "Verified", value: "verified" },
                { label: "Pending", value: "pending" },
                { label: "Rejected", value: "rejected" },
              ],
              placeholder: "Payment Status",
            },
            {
              key: "paymentMethod",
              options: [
                { label: "Money Order", value: "Money Order" },
                { label: "Cash", value: "Cash" },
                { label: "Bank Transfer", value: "Bank Transfer" },
                { label: "Other", value: "Other" },
              ],
              placeholder: "Payment Method",
            },
          ]}
          searchPlaceholder="Search payments..."
        />
      )}
      
      {/* Receipt View Dialog */}
      {selectedPayment && (
        <Dialog open={viewImageDialog} onOpenChange={setViewImageDialog}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Payment Receipt</DialogTitle>
            </DialogHeader>
            
            <div className="p-4 border rounded-md bg-gray-50">
              <div className="space-y-3 mb-4">
                <div className="flex justify-between">
                  <span className="text-sm font-medium text-gray-500">Client:</span>
                  <span className="text-sm text-gray-800">{selectedPayment.user?.fullName || "Unknown"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm font-medium text-gray-500">Amount:</span>
                  <span className="text-sm text-gray-800">{formatCurrency(selectedPayment.amount)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm font-medium text-gray-500">Date:</span>
                  <span className="text-sm text-gray-800">
                    {new Date(selectedPayment.paymentDate).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm font-medium text-gray-500">Method:</span>
                  <span className="text-sm text-gray-800">{selectedPayment.paymentMethod}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm font-medium text-gray-500">Status:</span>
                  <span>{getStatusBadge(selectedPayment.status)}</span>
                </div>
              </div>
              
              {/* Receipt Image Placeholder */}
              <div className="mt-4 bg-gray-200 h-48 rounded-md flex items-center justify-center">
                {selectedPayment.receiptImageUrl ? (
                  <img 
                    src={selectedPayment.receiptImageUrl} 
                    alt="Receipt" 
                    className="h-full object-contain" 
                  />
                ) : (
                  <div className="text-center">
                    <FileText className="h-12 w-12 mx-auto text-gray-400 mb-2" />
                    <p className="text-gray-500 text-sm">No receipt image available</p>
                  </div>
                )}
              </div>
            </div>
            
            <DialogFooter className="flex justify-between sm:justify-between">
              <div className="flex space-x-2">
                {selectedPayment.receiptImageUrl && (
                  <Button variant="outline" size="sm" className="flex items-center">
                    <Download className="h-4 w-4 mr-1" />
                    Download
                  </Button>
                )}
              </div>
              <div className="flex space-x-2">
                {selectedPayment.status === "pending" && (
                  <>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="bg-red-50 text-red-600 border-red-200 hover:bg-red-100 hover:text-red-700"
                      onClick={() => handleUpdateStatus(selectedPayment.id, "rejected")}
                    >
                      <XCircle className="h-4 w-4 mr-1" />
                      Reject
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm"
                      className="bg-emerald-50 text-emerald-600 border-emerald-200 hover:bg-emerald-100 hover:text-emerald-700"
                      onClick={() => handleUpdateStatus(selectedPayment.id, "verified")}
                    >
                      <CheckCircle className="h-4 w-4 mr-1" />
                      Verify
                    </Button>
                  </>
                )}
              </div>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </AdminLayout>
  );
};

export default AdminPayments;
