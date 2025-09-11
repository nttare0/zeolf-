import { useEffect, useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Calendar, Clock, Building, User, Mail, MessageSquare, Tag, CheckCircle, XCircle } from "lucide-react";

// Define the Appointment type
interface Appointment {
  id: number;
  clientName: string;
  clientEmail: string;
  company?: string;
  appointmentType: string;
  date: string;
  duration: number;
  status: string;
  notes?: string;
  assignedTo?: string | null;
}
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const appointmentSchema = z.object({
  clientName: z.string().min(1, "Name is required"),
  clientEmail: z.string().email("Invalid email address"),
  company: z.string().optional(),
  appointmentType: z.string().min(1, "Appointment type is required"),
  date: z.string().min(1, "Date is required"),
  duration: z.number().min(15, "Duration must be at least 15 minutes"),
  notes: z.string().optional(),
  status: z.string().default("scheduled"),
  assignedTo: z.string().optional().nullable(),
});

// AppointmentCard component for displaying appointments in a well-designed card
interface AppointmentCardProps {
  appointment: Appointment;
  source?: string;
}

function AppointmentCard({ appointment, source }: AppointmentCardProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const handleConfirm = async () => {
    try {
      const response = await apiRequest("PUT", `/api/appointments/${appointment.id}`, {
        status: "confirmed"
      });
      if (response.ok) {
        queryClient.invalidateQueries({ queryKey: ["/api/appointments"] });
        toast({
          title: "Success",
          description: "Appointment confirmed successfully"
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to confirm appointment",
        variant: "destructive"
      });
    }
  };

  const handleCancel = async () => {
    try {
      const response = await apiRequest("PUT", `/api/appointments/${appointment.id}`, {
        status: "cancelled"
      });
      if (response.ok) {
        queryClient.invalidateQueries({ queryKey: ["/api/appointments"] });
        toast({
          title: "Success",
          description: "Appointment cancelled successfully"
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to cancel appointment",
        variant: "destructive"
      });
    }
  };

  // Determine the source icon based on the appointment type
  const getSourceIcon = () => {
    if (source === "Contact Form") {
      return <MessageSquare className="w-4 h-4 text-purple-500" />;
    } else if (source === "Home Page") {
      return <Tag className="w-4 h-4 text-blue-500" />;
    } else {
      return <CheckCircle className="w-4 h-4 text-green-500" />;
    }
  };

  // Format the date for better display
  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
      });
    } catch (e) {
      return dateString;
    }
  };

  // Get status badge color
  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'scheduled':
        return 'bg-blue-100 text-blue-800';
      case 'confirmed':
        return 'bg-green-100 text-green-800';
      case 'completed':
        return 'bg-purple-100 text-purple-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <Card className="overflow-hidden transition-all hover:shadow-md">
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 px-6 py-4 border-b">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <User className="w-5 h-5 text-blue-600" />
            <h3 className="font-semibold text-lg text-slate-800">{appointment.clientName}</h3>
          </div>
          <Badge className={getStatusColor(appointment.status)}>
            {appointment.status}
          </Badge>
        </div>
      </div>
      
      <CardContent className="p-6 space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <div className="flex items-center space-x-2 text-sm">
              <Mail className="w-4 h-4 text-gray-500" />
              <span className="text-gray-700">{appointment.clientEmail}</span>
            </div>
            
            {appointment.company && (
              <div className="flex items-center space-x-2 text-sm">
                <Building className="w-4 h-4 text-gray-500" />
                <span className="text-gray-700">{appointment.company}</span>
              </div>
            )}
          </div>
          
          <div className="space-y-2">
            <div className="flex items-center space-x-2 text-sm">
              <Calendar className="w-4 h-4 text-gray-500" />
              <span className="text-gray-700">{formatDate(appointment.date)}</span>
            </div>
            
            <div className="flex items-center space-x-2 text-sm">
              <Clock className="w-4 h-4 text-gray-500" />
              <span className="text-gray-700">{appointment.duration} minutes</span>
            </div>
          </div>
        </div>
        
        {appointment.notes && (
          <div className="pt-2 border-t">
            <div className="flex items-start space-x-2 text-sm">
              <MessageSquare className="w-4 h-4 text-gray-500 mt-1" />
              <div>
                <p className="font-medium text-gray-700 mb-1">Notes:</p>
                <p className="text-gray-600">{appointment.notes}</p>
              </div>
            </div>
          </div>
        )}
      </CardContent>
      
      <CardFooter className="px-6 py-3 bg-gray-50 flex justify-between items-center">
        <div className="flex items-center space-x-2 text-xs text-gray-500">
          {source && (
            <>
              {getSourceIcon()}
              <span>Submitted via {source}</span>
            </>
          )}
          <div className="text-xs text-gray-400">
            ID: {appointment.id}
          </div>
        </div>
        <div className="flex items-center gap-2">
          {appointment.status === "scheduled" && (
            <>
              <Button 
                size="sm" 
                onClick={handleConfirm}
                className="bg-green-600 hover:bg-green-700 text-white"
              >
                <CheckCircle className="w-4 h-4" />
                <span className="ml-2">Confirm</span>
              </Button>
              <Button 
                size="sm" 
                variant="destructive"
                onClick={handleCancel}
              >
                <XCircle className="w-4 h-4" />
                <span className="ml-2">Cancel</span>
              </Button>
            </>
          )}
        </div>
      </CardFooter>
    </Card>
  );
}

export default function AppointmentManagement() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { isAuthenticated } = useAuth();

  const form = useForm<z.infer<typeof appointmentSchema>>({
    resolver: zodResolver(appointmentSchema),
    defaultValues: {
      clientName: "",
      clientEmail: "",
      company: "",
      appointmentType: "",
      date: "",
      duration: 30,
      notes: "",
      status: "scheduled",
      assignedTo: null,
    },
  });

  const { data: appointments = [], isLoading, error } = useQuery<Appointment[]>({
    queryKey: ["/api/appointments"],
    queryFn: async () => {
      const response = await apiRequest("GET", "/api/appointments");
      return response.json();
    },
    enabled: isAuthenticated,
    gcTime: 300000, // Cache data for 5 minutes (formerly cacheTime)
    staleTime: 30000, // Data remains fresh for 30 seconds
    refetchOnWindowFocus: false // Don't refetch when window regains focus
  });

  const updateAppointment = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<z.infer<typeof appointmentSchema>> }) => {
      const response = await apiRequest("PUT", `/api/appointments/${id}`, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/appointments"] });
      toast({
        title: "Success",
        description: "Appointment updated successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to update appointment",
        variant: "destructive",
      });
    },
  });

  const createAppointment = useMutation({
    mutationFn: async (data: z.infer<typeof appointmentSchema>) => {
      const response = await apiRequest("POST", "/api/appointments", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/appointments"] });
      toast({
        title: "Success",
        description: "Appointment created successfully",
      });
      form.reset();
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to create appointment",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: z.infer<typeof appointmentSchema>) => {
    // Add admin prefix to notes to distinguish from contact form submissions
    const adminData = {
      ...data,
      notes: data.notes ? `[Admin] ${data.notes}` : '[Admin] Created via admin panel'
    };
    createAppointment.mutate(adminData);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Create Appointment</CardTitle>
          <CardDescription>Schedule a new appointment</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="clientName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Client Name</FormLabel>
                    <FormControl>
                      <div className="flex items-center space-x-2">
                        <User className="w-4 h-4 text-gray-500" />
                        <Input {...field} />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="clientEmail"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Client Email</FormLabel>
                    <FormControl>
                      <div className="flex items-center space-x-2">
                        <Mail className="w-4 h-4 text-gray-500" />
                        <Input type="email" {...field} />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="company"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Company (Optional)</FormLabel>
                    <FormControl>
                      <div className="flex items-center space-x-2">
                        <Building className="w-4 h-4 text-gray-500" />
                        <Input {...field} />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="appointmentType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Appointment Type</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="technology">Technology</SelectItem>
                        <SelectItem value="energy">Energy</SelectItem>
                        <SelectItem value="consultation">Consultation</SelectItem>
                        <SelectItem value="admin">Admin</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="date"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Date and Time</FormLabel>
                    <FormControl>
                      <div className="flex items-center space-x-2">
                        <Calendar className="w-4 h-4 text-gray-500" />
                        <Input type="datetime-local" {...field} />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="duration"
                render={({ field: { onChange, ...field } }) => (
                  <FormItem>
                    <FormLabel>Duration (minutes)</FormLabel>
                    <FormControl>
                      <div className="flex items-center space-x-2">
                        <Clock className="w-4 h-4 text-gray-500" />
                        <Input 
                          type="number" 
                          min={15} 
                          step={15} 
                          onChange={(e) => onChange(parseInt(e.target.value))}
                          {...field}
                        />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="notes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Notes (Optional)</FormLabel>
                    <FormControl>
                      <div className="flex items-center space-x-2">
                        <MessageSquare className="w-4 h-4 text-gray-500" />
                        <Textarea {...field} />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Status</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select status" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="scheduled">Scheduled</SelectItem>
                        <SelectItem value="confirmed">Confirmed</SelectItem>
                        <SelectItem value="completed">Completed</SelectItem>
                        <SelectItem value="cancelled">Cancelled</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button type="submit" className="w-full">
                Create Appointment
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Appointments</CardTitle>
          <CardDescription>Manage existing appointments</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="all">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="contact">Contact Form</TabsTrigger>
              <TabsTrigger value="home">Home Page</TabsTrigger>
              <TabsTrigger value="admin">Admin Created</TabsTrigger>
            </TabsList>
            
            <TabsContent value="all" className="mt-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {isLoading ? (
                  <div className="col-span-2 text-center py-8">Loading appointments...</div>
                ) : !appointments || appointments.length === 0 ? (
                  <div className="col-span-2 text-center py-8">No appointments found in the database</div>
                ) : (
                  appointments.map((appointment: Appointment) => (
                    <AppointmentCard key={appointment.id} appointment={appointment} />
                  ))
                )}
              </div>
            </TabsContent>
            
            <TabsContent value="contact" className="mt-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {isLoading ? (
                  <div className="col-span-2 text-center py-8">Loading appointments...</div>
                ) : !appointments || appointments.filter((a) => a.notes?.includes('[Contact Form]') || (!a.notes?.includes('[Admin]') && a.appointmentType !== 'admin')).length === 0 ? (
                  <div className="col-span-2 text-center py-8">No contact form submissions found</div>
                ) : (
                  appointments
                    .filter((appointment) => appointment.notes?.includes('[Contact Form]') || (!appointment.notes?.includes('[Admin]') && appointment.appointmentType !== 'admin'))
                    .map((appointment) => (
                      <AppointmentCard 
                        key={appointment.id} 
                        appointment={appointment} 
                        source="Contact Form"
                      />
                    ))
                )}
              </div>
            </TabsContent>
            
            <TabsContent value="home" className="mt-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {isLoading ? (
                  <div className="col-span-2 text-center py-8">Loading appointments...</div>
                ) : !appointments || appointments.filter((a) => a.appointmentType.toLowerCase() !== 'consultation' && a.appointmentType.toLowerCase() !== 'admin').length === 0 ? (
                  <div className="col-span-2 text-center py-8">No home page submissions found</div>
                ) : (
                  appointments
                    .filter((appointment) => appointment.appointmentType.toLowerCase() !== 'consultation' && appointment.appointmentType.toLowerCase() !== 'admin')
                    .map((appointment) => (
                      <AppointmentCard 
                        key={appointment.id} 
                        appointment={appointment} 
                        source="Home Page"
                      />
                    ))
                )}
              </div>
            </TabsContent>
            
            <TabsContent value="admin" className="mt-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {isLoading ? (
                  <div className="col-span-2 text-center py-8">Loading appointments...</div>
                ) : !appointments || appointments.filter((a) => a.notes?.includes('[Admin]') || a.appointmentType === 'admin').length === 0 ? (
                  <div className="col-span-2 text-center py-8">No admin-created appointments found</div>
                ) : (
                  appointments
                    .filter((appointment) => appointment.notes?.includes('[Admin]') || appointment.appointmentType === 'admin')
                    .map((appointment) => (
                      <AppointmentCard 
                        key={appointment.id} 
                        appointment={appointment} 
                        source="Admin Panel"
                      />
                    ))
                )}
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
