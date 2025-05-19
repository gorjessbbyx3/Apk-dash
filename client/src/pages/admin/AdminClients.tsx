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
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Plus } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

const AdminClients: React.FC = () => {
  const [showAddClientDialog, setShowAddClientDialog] = useState(false);
  
  // Fetch clients
  const { data: clients, isLoading, refetch } = useQuery({
    queryKey: ['/api/users'],
  });
  
  const clientsSchema = z.object({
    username: z.string().min(3, "Username must be at least 3 characters"),
    password: z.string().min(6, "Password must be at least 6 characters"),
    fullName: z.string().min(2, "Full name is required"),
    email: z.string().email("Invalid email address"),
    bondId: z.string().min(3, "Bond ID is required"),
    phoneNumber: z.string().optional(),
  });
  
  const form = useForm<z.infer<typeof clientsSchema>>({
    resolver: zodResolver(clientsSchema),
    defaultValues: {
      username: "",
      password: "",
      fullName: "",
      email: "",
      bondId: "",
      phoneNumber: "",
    },
  });
  
  const onSubmit = async (data: z.infer<typeof clientsSchema>) => {
    try {
      await apiRequest("POST", "/api/users", {
        ...data,
        role: "client",
      });
      
      setShowAddClientDialog(false);
      form.reset();
      refetch();
    } catch (error) {
      console.error("Failed to add client:", error);
    }
  };
  
  const getClientStatusBadge = (checkInDate: string | null, paymentStatus: string) => {
    // This is a simplified example - in a real app, this logic would be more complex
    // based on check-in compliance and payment status
    if (!checkInDate) return "non-compliant";
    
    // Check if last check-in was within last 24 hours
    const lastCheckIn = new Date(checkInDate);
    const now = new Date();
    const diffHours = Math.abs(now.getTime() - lastCheckIn.getTime()) / 36e5;
    
    if (paymentStatus === "overdue") return "non-compliant";
    if (diffHours > 24) return "at-risk";
    return "compliant";
  };
  
  const clientsColumns = [
    {
      key: "fullName",
      title: "Client",
      render: (value: string, row: any) => (
        <div className="flex items-center">
          <Avatar className="h-10 w-10 mr-3">
            <AvatarFallback className="bg-gray-200 text-gray-600">
              {value.split(" ").map(n => n[0]).join("")}
            </AvatarFallback>
          </Avatar>
          <div>
            <div className="text-sm font-medium text-gray-900">{value}</div>
            <div className="text-xs text-gray-500">{row.email}</div>
          </div>
        </div>
      ),
    },
    {
      key: "bondId",
      title: "Bond ID",
    },
    {
      key: "status",
      title: "Status",
      render: (value: string) => {
        const renderBadge = () => {
          switch (value) {
            case "compliant":
              return <Badge className="bg-emerald-100 text-emerald-600 hover:bg-emerald-200">Compliant</Badge>;
            case "at-risk":
              return <Badge className="bg-amber-100 text-amber-600 hover:bg-amber-200">At Risk</Badge>;
            case "non-compliant":
              return <Badge className="bg-red-100 text-red-600 hover:bg-red-200">Non-compliant</Badge>;
            default:
              return <Badge variant="outline">{value}</Badge>;
          }
        };
        
        return renderBadge();
      },
    },
    {
      key: "lastCheckIn",
      title: "Last Check-in",
      render: (value: string) => {
        if (!value) return <span className="text-red-500 font-medium">Missed</span>;
        return value;
      },
    },
    {
      key: "nextCourtDate",
      title: "Next Court Date",
      render: (value: string) => {
        // Highlight upcoming court dates
        const courtDate = value ? new Date(value) : null;
        const today = new Date();
        const isUpcoming = courtDate && 
          (courtDate.getTime() - today.getTime()) < 7 * 24 * 60 * 60 * 1000; // Within 7 days
        
        return (
          <span className={isUpcoming ? "text-amber-500 font-medium" : ""}>
            {value || "None scheduled"}
          </span>
        );
      },
    },
    {
      key: "paymentStatus",
      title: "Payment Status",
      render: (value: string) => {
        const renderBadge = () => {
          switch (value) {
            case "current":
              return <Badge className="bg-emerald-100 text-emerald-600 hover:bg-emerald-200">Current</Badge>;
            case "pending":
              return <Badge className="bg-amber-100 text-amber-600 hover:bg-amber-200">Pending</Badge>;
            case "overdue":
              return <Badge className="bg-red-100 text-red-600 hover:bg-red-200">Overdue</Badge>;
            default:
              return <Badge variant="outline">{value}</Badge>;
          }
        };
        
        return renderBadge();
      },
    },
  ];
  
  // Process the client data to add derived fields like status and payment status
  const processedClients = React.useMemo(() => {
    if (!clients) return [];
    
    return clients.map((client: any) => {
      // In a real app, these would come from the API
      // This is just mock data for demonstration
      const lastCheckIn = "Today, 8:32 AM";
      const nextCourtDate = "Apr 15, 2023";
      const paymentStatus = client.id % 3 === 0 ? "overdue" : 
                          client.id % 2 === 0 ? "pending" : "current";
      
      return {
        ...client,
        lastCheckIn,
        nextCourtDate,
        paymentStatus,
        status: getClientStatusBadge(lastCheckIn, paymentStatus),
      };
    });
  }, [clients]);
  
  return (
    <AdminLayout title="Client Management">
      <div className="mb-6 flex justify-between">
        <div>
          <p className="text-gray-500">Manage all your clients in one place</p>
        </div>
        <Button onClick={() => setShowAddClientDialog(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Add New Client
        </Button>
      </div>
      
      {isLoading ? (
        <div className="text-center py-8">Loading clients...</div>
      ) : (
        <DataTable
          columns={clientsColumns}
          data={processedClients}
          title="Clients"
          filterOptions={[
            {
              key: "status",
              options: [
                { label: "Compliant", value: "compliant" },
                { label: "At Risk", value: "at-risk" },
                { label: "Non-compliant", value: "non-compliant" },
              ],
              placeholder: "All Statuses",
            },
            {
              key: "paymentStatus",
              options: [
                { label: "Current", value: "current" },
                { label: "Pending", value: "pending" },
                { label: "Overdue", value: "overdue" },
              ],
              placeholder: "Payment Status",
            },
          ]}
          searchPlaceholder="Search clients..."
        />
      )}
      
      {/* Add Client Dialog */}
      <Dialog open={showAddClientDialog} onOpenChange={setShowAddClientDialog}>
        <DialogContent className="sm:max-w-[525px]">
          <DialogHeader>
            <DialogTitle>Add New Client</DialogTitle>
            <DialogDescription>
              Enter the client's information to create a new account.
            </DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="fullName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Full Name</FormLabel>
                      <FormControl>
                        <Input placeholder="John Doe" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="bondId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Bond ID</FormLabel>
                      <FormControl>
                        <Input placeholder="A-12345" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="username"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Username</FormLabel>
                      <FormControl>
                        <Input placeholder="johndoe" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Password</FormLabel>
                      <FormControl>
                        <Input type="password" placeholder="••••••••" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email</FormLabel>
                      <FormControl>
                        <Input type="email" placeholder="john@example.com" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="phoneNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Phone Number</FormLabel>
                      <FormControl>
                        <Input placeholder="(555) 123-4567" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setShowAddClientDialog(false)}>
                  Cancel
                </Button>
                <Button type="submit">Create Client</Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
};

export default AdminClients;
