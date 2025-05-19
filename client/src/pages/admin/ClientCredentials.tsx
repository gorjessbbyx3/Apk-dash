import React, { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import AdminLayout from "@/components/admin/AdminLayout";
import { DataTable } from "@/components/ui/data-table";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogFooter,
  DialogTrigger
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
import { PlusCircle, RefreshCw, Eye, EyeOff, Key, UserPlus, Edit, Trash } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { apiRequest, queryClient } from "@/lib/queryClient";

// Form schema for creating/updating client credentials
const clientCredentialsSchema = z.object({
  username: z.string().min(3, "Username must be at least 3 characters"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  fullName: z.string().min(2, "Full name is required"),
  email: z.string().email("Please enter a valid email"),
  bondId: z.string().min(1, "Bond ID is required"),
  phoneNumber: z.string().optional()
});

type ClientCredentialsFormValues = z.infer<typeof clientCredentialsSchema>;

const ClientCredentials: React.FC = () => {
  const { toast } = useToast();
  const [isCreating, setIsCreating] = useState(false);
  const [isEditing, setIsEditing] = useState<number | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [generatedPassword, setGeneratedPassword] = useState("");
  
  // Fetch clients data
  const { data: clients, isLoading, refetch } = useQuery({
    queryKey: ['/api/users'],
    staleTime: 30000, // 30 seconds
  });
  
  // Create form
  const form = useForm<ClientCredentialsFormValues>({
    resolver: zodResolver(clientCredentialsSchema),
    defaultValues: {
      username: "",
      password: "",
      fullName: "",
      email: "",
      bondId: "",
      phoneNumber: ""
    }
  });
  
  // Create client mutation
  const createMutation = useMutation({
    mutationFn: async (data: ClientCredentialsFormValues) => {
      return apiRequest('/api/users', {
        method: 'POST',
        body: JSON.stringify({
          ...data,
          role: "client",
          profileImageUrl: null
        })
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/users'] });
      toast({
        title: "Client created",
        description: "The client has been successfully created."
      });
      form.reset();
      setIsCreating(false);
      setGeneratedPassword("");
      refetch();
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to create client. Please try again.",
        variant: "destructive"
      });
    }
  });
  
  // Update client mutation
  const updateMutation = useMutation({
    mutationFn: async (data: ClientCredentialsFormValues & { id: number }) => {
      const { id, ...updateData } = data;
      return apiRequest(`/api/users/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(updateData)
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/users'] });
      toast({
        title: "Client updated",
        description: "The client credentials have been updated."
      });
      form.reset();
      setIsEditing(null);
      setGeneratedPassword("");
      refetch();
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to update client. Please try again.",
        variant: "destructive"
      });
    }
  });
  
  // Delete client mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      return apiRequest(`/api/users/${id}`, {
        method: 'DELETE'
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/users'] });
      toast({
        title: "Client deleted",
        description: "The client has been removed from the system."
      });
      refetch();
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to delete client. Please try again.",
        variant: "destructive"
      });
    }
  });
  
  // Handle form submission
  const onSubmit = (data: ClientCredentialsFormValues) => {
    if (isEditing !== null) {
      updateMutation.mutate({ ...data, id: isEditing });
    } else {
      createMutation.mutate(data);
    }
  };
  
  // Generate a random password
  const generatePassword = () => {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*";
    let password = "";
    for (let i = 0; i < 10; i++) {
      password += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setGeneratedPassword(password);
    form.setValue("password", password);
  };
  
  // Handle edit client
  const handleEditClient = (client: any) => {
    setIsEditing(client.id);
    form.reset({
      username: client.username,
      password: "", // Don't populate password for security reasons
      fullName: client.fullName,
      email: client.email,
      bondId: client.bondId,
      phoneNumber: client.phoneNumber || ""
    });
    setIsCreating(true);
  };
  
  // Handle delete client
  const handleDeleteClient = (id: number) => {
    if (window.confirm("Are you sure you want to delete this client? This action cannot be undone.")) {
      deleteMutation.mutate(id);
    }
  };
  
  // Table columns
  const columns = [
    {
      key: "fullName",
      title: "Client Name"
    },
    {
      key: "username",
      title: "Username"
    },
    {
      key: "bondId",
      title: "Bond ID"
    },
    {
      key: "email",
      title: "Email"
    },
    {
      key: "phoneNumber",
      title: "Phone Number",
      render: (value: any) => value || "N/A"
    },
    {
      key: "actions",
      title: "Actions",
      render: (_: any, row: any) => (
        <div className="flex space-x-2">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => handleEditClient(row)}
          >
            <Edit className="h-4 w-4 mr-1" /> Edit
          </Button>
          <Button 
            variant="destructive" 
            size="sm"
            onClick={() => handleDeleteClient(row.id)}
          >
            <Trash className="h-4 w-4 mr-1" /> Delete
          </Button>
        </div>
      )
    }
  ];
  
  return (
    <AdminLayout title="Client Credentials">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Manage Client Credentials</CardTitle>
          <Dialog open={isCreating} onOpenChange={setIsCreating}>
            <DialogTrigger asChild>
              <Button onClick={() => { setIsEditing(null); form.reset(); setGeneratedPassword(""); }}>
                <UserPlus className="h-4 w-4 mr-2" /> Add New Client
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[550px]">
              <DialogHeader>
                <DialogTitle>{isEditing !== null ? "Edit Client" : "Create New Client"}</DialogTitle>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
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
                      name="phoneNumber"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Phone Number (Optional)</FormLabel>
                          <FormControl>
                            <Input placeholder="555-123-4567" {...field} />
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
                          <div className="flex space-x-2">
                            <div className="relative flex-1">
                              <FormControl>
                                <Input 
                                  type={showPassword ? "text" : "password"} 
                                  placeholder="••••••••" 
                                  {...field} 
                                  value={generatedPassword || field.value}
                                />
                              </FormControl>
                              <button 
                                type="button"
                                className="absolute right-3 top-2.5 text-gray-500 hover:text-gray-700"
                                onClick={() => setShowPassword(!showPassword)}
                              >
                                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                              </button>
                            </div>
                            <Button 
                              type="button" 
                              variant="outline" 
                              size="icon"
                              onClick={generatePassword}
                              title="Generate random password"
                            >
                              <Key className="h-4 w-4" />
                            </Button>
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  
                  <DialogFooter>
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={() => {
                        form.reset();
                        setIsCreating(false);
                        setGeneratedPassword("");
                      }}
                    >
                      Cancel
                    </Button>
                    <Button 
                      type="submit" 
                      disabled={createMutation.isPending || updateMutation.isPending}
                    >
                      {(createMutation.isPending || updateMutation.isPending) && (
                        <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                      )}
                      {isEditing !== null ? "Update Client" : "Create Client"}
                    </Button>
                  </DialogFooter>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center p-6">
              <RefreshCw className="h-6 w-6 animate-spin text-primary" />
            </div>
          ) : !clients || clients.length === 0 ? (
            <div className="text-center p-6 border rounded-lg">
              <UserPlus className="h-8 w-8 mx-auto text-gray-400 mb-2" />
              <h3 className="text-lg font-medium">No clients yet</h3>
              <p className="text-gray-500 mb-4">Add your first client to manage their credentials</p>
              <Button onClick={() => { setIsEditing(null); form.reset(); setIsCreating(true); }}>
                <PlusCircle className="h-4 w-4 mr-2" /> Add New Client
              </Button>
            </div>
          ) : (
            <DataTable 
              columns={columns}
              data={clients.filter((client: any) => client.role === "client")}
            />
          )}
        </CardContent>
      </Card>
    </AdminLayout>
  );
};

export default ClientCredentials;