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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Calendar, Plus, BellRing, Calendar as CalendarIcon, Clock } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { queryClient } from "@/lib/queryClient";

const AdminCourtDates: React.FC = () => {
  const [showAddDialog, setShowAddDialog] = useState(false);
  
  // Fetch court dates
  const { data: courtDates, isLoading: courtDatesLoading } = useQuery({
    queryKey: ['/api/court-dates/upcoming'],
  });
  
  // Fetch clients for the dropdown
  const { data: clients } = useQuery({
    queryKey: ['/api/users'],
  });
  
  const courtDateSchema = z.object({
    userId: z.string(),
    title: z.string().min(3, "Title is required"),
    date: z.string(),
    time: z.string(),
    location: z.string().min(3, "Location is required"),
    description: z.string().optional(),
  });
  
  const form = useForm<z.infer<typeof courtDateSchema>>({
    resolver: zodResolver(courtDateSchema),
    defaultValues: {
      userId: "",
      title: "",
      date: "",
      time: "",
      location: "",
      description: "",
    },
  });
  
  const onSubmit = async (data: z.infer<typeof courtDateSchema>) => {
    try {
      // Combine date and time into a single ISO date string
      const dateTime = new Date(`${data.date}T${data.time}`);
      
      await apiRequest("POST", "/api/court-dates", {
        userId: parseInt(data.userId),
        date: dateTime.toISOString(),
        title: data.title,
        location: data.location,
        description: data.description,
        notificationSent: false,
      });
      
      setShowAddDialog(false);
      form.reset();
      queryClient.invalidateQueries({ queryKey: ['/api/court-dates/upcoming'] });
    } catch (error) {
      console.error("Failed to add court date:", error);
    }
  };
  
  // Format days away
  const formatDaysAway = (dateString: string) => {
    const today = new Date();
    const courtDate = new Date(dateString);
    
    // Reset time part for accurate day calculation
    today.setHours(0, 0, 0, 0);
    courtDate.setHours(0, 0, 0, 0);
    
    const diffTime = courtDate.getTime() - today.getTime();
    const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return "Today";
    if (diffDays === 1) return "Tomorrow";
    if (diffDays < 0) return `${Math.abs(diffDays)} days ago`;
    return `${diffDays} days away`;
  };
  
  // Get status badge based on days away
  const getStatusBadge = (dateString: string) => {
    const today = new Date();
    const courtDate = new Date(dateString);
    
    today.setHours(0, 0, 0, 0);
    courtDate.setHours(0, 0, 0, 0);
    
    const diffTime = courtDate.getTime() - today.getTime();
    const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) {
      return <Badge className="bg-gray-100 text-gray-600 hover:bg-gray-200">Past</Badge>;
    } else if (diffDays <= 7) {
      return <Badge className="bg-red-100 text-red-600 hover:bg-red-200">Urgent</Badge>;
    } else if (diffDays <= 14) {
      return <Badge className="bg-amber-100 text-amber-600 hover:bg-amber-200">Upcoming</Badge>;
    } else {
      return <Badge className="bg-emerald-100 text-emerald-600 hover:bg-emerald-200">Scheduled</Badge>;
    }
  };
  
  const courtDatesColumns = [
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
      key: "courtDate",
      title: "Court Info",
      render: (value: any, row: any) => (
        <div>
          <div className="text-sm font-medium text-gray-900">{row.courtDate?.title || "Unknown Hearing"}</div>
          <div className="text-xs text-gray-500">{row.courtDate?.location || "Unknown Location"}</div>
        </div>
      ),
    },
    {
      key: "date",
      title: "Date & Time",
      render: (value: any, row: any) => {
        if (!row.courtDate?.date) return "Unknown";
        
        const date = new Date(row.courtDate.date);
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
      key: "daysAway",
      title: "Days Away",
      render: (value: any, row: any) => (
        <div className="text-sm">
          {row.courtDate?.date ? formatDaysAway(row.courtDate.date) : "Unknown"}
        </div>
      ),
    },
    {
      key: "status",
      title: "Status",
      render: (value: any, row: any) => (
        row.courtDate?.date ? getStatusBadge(row.courtDate.date) : <Badge variant="outline">Unknown</Badge>
      ),
    },
    {
      key: "notification",
      title: "Notification",
      render: (value: any, row: any) => (
        <Badge variant={row.courtDate?.notificationSent ? "default" : "outline"} className={row.courtDate?.notificationSent ? "bg-blue-100 text-blue-600 hover:bg-blue-200" : ""}>
          {row.courtDate?.notificationSent ? "Sent" : "Not Sent"}
        </Badge>
      ),
    },
  ];
  
  return (
    <AdminLayout title="Court Date Management">
      <div className="mb-6 flex justify-between">
        <div>
          <p className="text-gray-500">Manage upcoming court dates for all clients</p>
        </div>
        <Button onClick={() => setShowAddDialog(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Add Court Date
        </Button>
      </div>
      
      {/* Court Dates Table */}
      {courtDatesLoading ? (
        <div className="text-center py-8">Loading court dates...</div>
      ) : (
        <DataTable
          columns={courtDatesColumns}
          data={courtDates || []}
          title="Upcoming Court Dates"
          filterOptions={[
            {
              key: "status",
              options: [
                { label: "Urgent", value: "urgent" },
                { label: "Upcoming", value: "upcoming" },
                { label: "Scheduled", value: "scheduled" },
                { label: "Past", value: "past" },
              ],
              placeholder: "Status",
            },
          ]}
          searchPlaceholder="Search court dates..."
        />
      )}
      
      {/* Add Court Date Dialog */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="sm:max-w-[525px]">
          <DialogHeader>
            <DialogTitle>Add New Court Date</DialogTitle>
            <DialogDescription>
              Schedule a new court date for a client.
            </DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="userId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Client</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a client" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {clients?.map((client: any) => (
                          <SelectItem key={client.id} value={client.id.toString()}>
                            {client.fullName} (Bond #{client.bondId})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Court Event Title</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. Status Hearing" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="date"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Date</FormLabel>
                      <FormControl>
                        <div className="flex">
                          <CalendarIcon className="h-4 w-4 text-gray-400 mr-2 mt-3" />
                          <Input type="date" {...field} />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="time"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Time</FormLabel>
                      <FormControl>
                        <div className="flex">
                          <Clock className="h-4 w-4 text-gray-400 mr-2 mt-3" />
                          <Input type="time" {...field} />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              
              <FormField
                control={form.control}
                name="location"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Location</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. County Courthouse, Room 301" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description (Optional)</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Additional details about the court date..." 
                        rows={3} 
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <DialogFooter className="pt-4">
                <Button type="button" variant="outline" onClick={() => setShowAddDialog(false)}>
                  Cancel
                </Button>
                <Button type="submit" className="flex items-center">
                  <BellRing className="mr-2 h-4 w-4" />
                  Schedule and Notify
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
};

export default AdminCourtDates;
