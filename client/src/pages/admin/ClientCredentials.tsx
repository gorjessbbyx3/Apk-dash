
import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import AdminLayout from "@/components/admin/AdminLayout";
import { DataTable } from "@/components/ui/data-table";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  UserPlus,
  Key,
  Eye,
  EyeOff,
  Copy,
  RefreshCw,
  Trash2,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface NewClientForm {
  username: string;
  password: string;
  fullName: string;
  email: string;
  bondId: string;
  phoneNumber: string;
}

const ClientCredentials: React.FC = () => {
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [showPasswords, setShowPasswords] = useState<{ [key: number]: boolean }>({});
  const [newClient, setNewClient] = useState<NewClientForm>({
    username: "",
    password: "",
    fullName: "",
    email: "",
    bondId: "",
    phoneNumber: "",
  });
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch all users
  const { data: users, isLoading } = useQuery({
    queryKey: ['/api/users'],
  });

  // Filter clients only
  const clients = React.useMemo(() => {
    if (!users) return [];
    return users.filter((user: any) => user.role === 'client');
  }, [users]);

  // Create client mutation
  const createClientMutation = useMutation({
    mutationFn: async (clientData: NewClientForm) => {
      const response = await fetch('/api/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...clientData,
          role: 'client'
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to create client');
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/users'] });
      setCreateDialogOpen(false);
      setNewClient({
        username: "",
        password: "",
        fullName: "",
        email: "",
        bondId: "",
        phoneNumber: "",
      });
      toast({
        title: "Client Created",
        description: "New client has been created successfully.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Creation Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const generatePassword = () => {
    const charset = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%";
    let password = "";
    for (let i = 0; i < 12; i++) {
      password += charset.charAt(Math.floor(Math.random() * charset.length));
    }
    setNewClient(prev => ({ ...prev, password }));
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast({
        title: "Copied!",
        description: "Text has been copied to clipboard.",
      });
    } catch (err) {
      toast({
        title: "Copy Failed",
        description: "Could not copy to clipboard.",
        variant: "destructive",
      });
    }
  };

  const togglePasswordVisibility = (userId: number) => {
    setShowPasswords(prev => ({
      ...prev,
      [userId]: !prev[userId]
    }));
  };

  const handleInputChange = (field: keyof NewClientForm) => (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    setNewClient(prev => ({
      ...prev,
      [field]: e.target.value
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation
    if (!newClient.username || !newClient.password || !newClient.fullName || 
        !newClient.email || !newClient.bondId) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    createClientMutation.mutate(newClient);
  };

  const credentialsColumns = [
    {
      key: "profile",
      title: "Client",
      render: (value: any, row: any) => (
        <div className="flex items-center">
          <Avatar className="h-10 w-10 mr-3">
            <AvatarFallback className="bg-primary text-white">
              {row.fullName ? row.fullName.split(" ").map((n: string) => n[0]).join("") : "?"}
            </AvatarFallback>
          </Avatar>
          <div>
            <div className="text-sm font-medium text-gray-900">{row.fullName}</div>
            <div className="text-xs text-gray-500">Bond ID: {row.bondId}</div>
          </div>
        </div>
      ),
    },
    {
      key: "username",
      title: "Username",
      render: (value: string) => (
        <div className="flex items-center space-x-2">
          <code className="bg-gray-100 px-2 py-1 rounded text-sm">{value}</code>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => copyToClipboard(value)}
          >
            <Copy className="h-3 w-3" />
          </Button>
        </div>
      ),
    },
    {
      key: "password",
      title: "Password",
      render: (value: string, row: any) => (
        <div className="flex items-center space-x-2">
          <code className="bg-gray-100 px-2 py-1 rounded text-sm">
            {showPasswords[row.id] ? value : "••••••••"}
          </code>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => togglePasswordVisibility(row.id)}
          >
            {showPasswords[row.id] ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => copyToClipboard(value)}
          >
            <Copy className="h-3 w-3" />
          </Button>
        </div>
      ),
    },
    {
      key: "email",
      title: "Email",
      render: (value: string) => (
        <div className="text-sm">{value}</div>
      ),
    },
    {
      key: "status",
      title: "Status",
      render: (value: any, row: any) => (
        <Badge className="bg-emerald-100 text-emerald-600">Active</Badge>
      ),
    },
  ];

  return (
    <AdminLayout title="Client Credentials">
      <div className="mb-6">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Client Account Management</CardTitle>
              <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="flex items-center">
                    <UserPlus className="h-4 w-4 mr-2" />
                    Create New Client
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-md">
                  <DialogHeader>
                    <DialogTitle>Create New Client</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="fullName">Full Name *</Label>
                      <Input
                        id="fullName"
                        value={newClient.fullName}
                        onChange={handleInputChange("fullName")}
                        placeholder="John Doe"
                        required
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="username">Username *</Label>
                      <Input
                        id="username"
                        value={newClient.username}
                        onChange={handleInputChange("username")}
                        placeholder="john.doe"
                        required
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="password">Password *</Label>
                      <div className="flex space-x-2">
                        <Input
                          id="password"
                          type="text"
                          value={newClient.password}
                          onChange={handleInputChange("password")}
                          placeholder="Enter password"
                          required
                        />
                        <Button
                          type="button"
                          variant="outline"
                          onClick={generatePassword}
                        >
                          <RefreshCw className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="email">Email *</Label>
                      <Input
                        id="email"
                        type="email"
                        value={newClient.email}
                        onChange={handleInputChange("email")}
                        placeholder="john@example.com"
                        required
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="bondId">Bond ID *</Label>
                      <Input
                        id="bondId"
                        value={newClient.bondId}
                        onChange={handleInputChange("bondId")}
                        placeholder="B123456"
                        required
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="phoneNumber">Phone Number</Label>
                      <Input
                        id="phoneNumber"
                        type="tel"
                        value={newClient.phoneNumber}
                        onChange={handleInputChange("phoneNumber")}
                        placeholder="+1 (555) 123-4567"
                      />
                    </div>

                    <div className="flex space-x-2 pt-4">
                      <Button 
                        type="button" 
                        variant="outline" 
                        onClick={() => setCreateDialogOpen(false)}
                        className="flex-1"
                      >
                        Cancel
                      </Button>
                      <Button 
                        type="submit" 
                        disabled={createClientMutation.isPending}
                        className="flex-1"
                      >
                        {createClientMutation.isPending ? "Creating..." : "Create Client"}
                      </Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex items-center justify-center h-64">
                <p className="text-gray-500">Loading client credentials...</p>
              </div>
            ) : clients.length > 0 ? (
              <DataTable 
                columns={credentialsColumns}
                data={clients}
              />
            ) : (
              <div className="flex items-center justify-center h-64">
                <div className="text-center">
                  <Key className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                  <p className="text-gray-500">No client accounts found</p>
                  <p className="text-xs text-gray-400 mt-1">Create your first client account to get started</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Instructions Card */}
      <Card>
        <CardHeader>
          <CardTitle>Instructions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 text-sm">
            <div className="flex items-start space-x-2">
              <div className="w-6 h-6 bg-primary text-white rounded-full flex items-center justify-center text-xs font-bold">1</div>
              <p>Create client accounts using the "Create New Client" button above.</p>
            </div>
            <div className="flex items-start space-x-2">
              <div className="w-6 h-6 bg-primary text-white rounded-full flex items-center justify-center text-xs font-bold">2</div>
              <p>Share the username and password with the client securely.</p>
            </div>
            <div className="flex items-start space-x-2">
              <div className="w-6 h-6 bg-primary text-white rounded-full flex items-center justify-center text-xs font-bold">3</div>
              <p>Clients can use these credentials to log into the mobile app.</p>
            </div>
            <div className="flex items-start space-x-2">
              <div className="w-6 h-6 bg-primary text-white rounded-full flex items-center justify-center text-xs font-bold">4</div>
              <p>Use the copy buttons to easily share credentials via secure channels.</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </AdminLayout>
  );
};

export default ClientCredentials;
