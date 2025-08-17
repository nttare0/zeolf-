import { useEffect, useState } from "react";
import ResourceManagement from "@/components/ResourceManagement";
import AppointmentManagement from "@/components/AppointmentManagement";
import { useDispatch, useSelector } from "react-redux";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { 
  BarChart3, 
  Users, 
  FileText, 
  Calendar, 
  Mail, 
  Plus,
  Edit2,
  Trash2,
  Download,
  Eye,
  Settings,
  Share2,
  Clock,
  MessageSquare,
  Phone,
  Building,
  CheckCircle,
  XCircle,
  Activity,
  Globe,
  Send,
  User
} from "lucide-react";

// Social Post Form Schema
const socialPostSchema = z.object({
  platform: z.string().min(1, "Platform is required"),
  content: z.string().min(1, "Content is required").max(500, "Content must be under 500 characters"),
  imageUrl: z.string().optional(),
  scheduledFor: z.string().optional(),
});

// Appointment Form Schema
const appointmentSchema = z.object({
  clientName: z.string().min(1, "Client name is required"),
  clientEmail: z.string().email("Valid email is required"),
  company: z.string().optional(),
  appointmentType: z.string().min(1, "Appointment type is required"),
  date: z.string().min(1, "Date is required"),
  duration: z.number().min(15).max(240),
  notes: z.string().optional(),
});

export default function Admin() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();
  const queryClient = useQueryClient();
  const [selectedTab, setSelectedTab] = useState("overview");

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  // Redux: Fetch resources and social posts
  const dispatch = useDispatch();
  const resources = useSelector((state: any) => state.resources.resources);
  const resourcesLoading = useSelector((state: any) => state.resources.loading);
  const socialPosts = useSelector((state: any) => state.socialPosts.posts);
  const socialPostsLoading = useSelector((state: any) => state.socialPosts.loading);

  useEffect(() => {
    if (isAuthenticated) {
      dispatch(require("@/slices/resourcesSlice").fetchResources());
      dispatch(require("@/slices/socialPostsSlice").fetchSocialPosts());
    }
  }, [isAuthenticated, dispatch]);

  // Resource editing state
  const [editingResources, setEditingResources] = useState<any>({});

  // Resource update mutation
  const updateResourceMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: any }) => {
      return await apiRequest("PUT", `/api/admin/resources/${id}`, data);
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Resource updated successfully" });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/resources"] });
      setEditingResources({});
    },
    onError: (error) => {
      toast({ title: "Error", description: "Failed to update resource", variant: "destructive" });
    },
  });

  const { data: events = [] } = useQuery({
    queryKey: ["/api/admin/events"],
    enabled: isAuthenticated,
  });

  const { data: newsletters } = useQuery({
    queryKey: ["/api/admin/newsletters"],
    enabled: isAuthenticated,
  });


  // Import appointment types from shared types
  import type { Appointment } from '../../shared/types';

  // Fetch appointments using React Query
  const { data: appointments = [], isLoading: appointmentsLoading, error: appointmentsError } = useQuery<Appointment[]>({
    queryKey: ["/api/appointments"],
    queryFn: async () => {
      console.log("Fetching appointments...");
      try {
        const res = await fetch("/api/appointments", {
          headers: {
            'Accept': 'application/json',
          },
          credentials: "include",
          headers: {
            "Accept": "application/json"
          }
        });
        const data = await res.json();
        console.log("Appointments data received:", data);
        if (!res.ok) {
          console.error("Failed to fetch appointments:", res.status, res.statusText, data);
          throw new Error(data.message || "Failed to fetch appointments");
        }
        return data;
      } catch (error) {
        console.error("Error fetching appointments:", error);
        throw error;
      }
    },
    enabled: isAuthenticated,
  });

  const { data: adminLogs = [] } = useQuery({
    queryKey: ["/api/admin/logs"],
    enabled: isAuthenticated,
  });

  // Social Media Management
  const socialPostForm = useForm<z.infer<typeof socialPostSchema>>({
    resolver: zodResolver(socialPostSchema),
    defaultValues: {
      platform: "",
      content: "",
      imageUrl: "",
      scheduledFor: "",
    },
  });

  // Redux: Add social post
  const { addSocialPost } = require("@/slices/socialPostsSlice");
  const handleCreateSocialPost = (data: z.infer<typeof socialPostSchema>) => {
    dispatch(addSocialPost(data))
      .unwrap()
      .then(() => {
        toast({ title: "Success", description: "Social post created successfully" });
        socialPostForm.reset();
      })
      .catch((error: any) => {
        toast({ title: "Error", description: error || "Failed to create social post", variant: "destructive" });
      });
  };

  const publishPostMutation = useMutation({
    mutationFn: async (postId: number) => {
      return await apiRequest("POST", `/api/admin/social-posts/${postId}/publish`);
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Post published successfully" });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/social-posts"] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({ title: "Error", description: "Failed to publish post", variant: "destructive" });
    },
  });

  // Appointment Management
  const appointmentForm = useForm<z.infer<typeof appointmentSchema>>({
    resolver: zodResolver(appointmentSchema),
    defaultValues: {
      clientName: "",
      clientEmail: "",
      company: "",
      appointmentType: "",
      date: "",
      duration: 60,
      notes: "",
    },
  });

  const confirmAppointmentMutation = useMutation({
    mutationFn: async (appointmentId: number) => {
      return await apiRequest("POST", `/api/admin/appointments/${appointmentId}/confirm`);
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Appointment confirmed" });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/appointments"] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({ title: "Error", description: "Failed to confirm appointment", variant: "destructive" });
    },
  });

  const cancelAppointmentMutation = useMutation({
    mutationFn: async (appointmentId: number) => {
      return await apiRequest("POST", `/api/admin/appointments/${appointmentId}/cancel`);
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Appointment cancelled" });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/appointments"] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({ title: "Error", description: "Failed to cancel appointment", variant: "destructive" });
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading admin dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Zeolf Administrator Center
          </h1>
          <p className="text-gray-600 mt-2">Comprehensive management dashboard for all platform operations</p>
        </div>

        <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-6">
                    <TabsList className="grid w-full grid-cols-6 rounded-lg bg-gray-100 p-1">
            <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
            <TabsTrigger value="activity">Activity</TabsTrigger>
            <TabsTrigger value="resources">Resources</TabsTrigger>
            <TabsTrigger value="appointments">Appointments</TabsTrigger>
            <TabsTrigger value="events">Events</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>

          {/* Overview Dashboard */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card className="bg-white/60 backdrop-blur-sm border-0 shadow-lg">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm font-medium text-gray-600">Total Resources</CardTitle>
                    <FileText className="w-4 h-4 text-blue-600" />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-gray-900">{resources?.length || 0}</div>
                  <p className="text-xs text-gray-500 mt-1">Active research materials</p>
                </CardContent>
              </Card>

              <Card className="bg-white/60 backdrop-blur-sm border-0 shadow-lg">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm font-medium text-gray-600">Social Posts</CardTitle>
                    <Share2 className="w-4 h-4 text-green-600" />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-gray-900">{socialPosts?.length || 0}</div>
                  <p className="text-xs text-gray-500 mt-1">Published & scheduled</p>
                </CardContent>
              </Card>

              <Card className="bg-white/60 backdrop-blur-sm border-0 shadow-lg">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm font-medium text-gray-600">Appointments</CardTitle>
                    <Calendar className="w-4 h-4 text-purple-600" />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-gray-900">{appointments?.length || 0}</div>
                  <p className="text-xs text-gray-500 mt-1">Scheduled meetings</p>
                </CardContent>
              </Card>

              <Card className="bg-white/60 backdrop-blur-sm border-0 shadow-lg">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm font-medium text-gray-600">Active Events</CardTitle>
                    <Users className="w-4 h-4 text-orange-600" />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-gray-900">{Array.isArray(events) ? events.length : 0}</div>
                  <p className="text-xs text-gray-500 mt-1">Webinars & workshops</p>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="bg-white/60 backdrop-blur-sm border-0 shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-purple-600" />
                    Recent Appointments
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {appointmentsLoading ? (
                      <div className="flex items-center justify-center p-4">
                        <span className="loading loading-spinner loading-md"></span>
                      </div>
                    ) : appointmentsError ? (
                      <div className="text-red-500 p-4">
                        Error loading appointments: {appointmentsError.message}
                      </div>
                    ) : appointments && appointments.length > 0 ? (
                      appointments.slice(0, 5).map((appointment: Appointment) => (
                        <div key={appointment.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <div>
                            <p className="font-medium text-gray-900">{appointment.clientName}</p>
                            <p className="text-sm text-gray-600">{appointment.appointmentType}</p>
                            <p className="text-xs text-gray-500">
                              {new Date(appointment.date).toLocaleDateString()} {/* Use proper date formatting */}
                              {appointment.duration && ` - ${appointment.duration} minutes`}
                            </p>
                            {appointment.clientEmail && (
                              <p className="text-xs text-blue-500">{appointment.clientEmail}</p>
                            )}
                          </div>
                          <div className="flex flex-col items-end gap-2">
                            <Badge variant={
                              appointment.status === "confirmed" ? "default" :
                              appointment.status === "cancelled" ? "destructive" : 
                              "secondary"
                            }>
                              {appointment.status}
                            </Badge>
                            {appointment.company && (
                              <span className="text-xs text-gray-500">{appointment.company}</span>
                            )}
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="text-gray-500 p-4 text-center">
                        No appointments scheduled yet.
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white/60 backdrop-blur-sm border-0 shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Share2 className="w-5 h-5 text-green-600" />
                    Social Media Activity
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {socialPosts?.slice(0, 5).map((post: any) => (
                      <div key={post.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div>
                          <p className="font-medium text-gray-900">{post.platform}</p>
                          <p className="text-sm text-gray-600">{post.content.substring(0, 50)}...</p>
                          <p className="text-xs text-gray-500">
                            {new Date(post.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                        <Badge variant={
                          post.status === "published" ? "default" :
                          post.status === "scheduled" ? "secondary" : 
                          "outline"
                        }>
                          {post.status}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Social Media Management */}
          <TabsContent value="social" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-900">Social Media Management</h2>
              <Dialog>
                <DialogTrigger asChild>
                  <Button className="tech-gradient text-white">
                    <Plus className="w-4 h-4 mr-2" />
                    Create Post
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-md" style={{ backgroundColor: '#ffffffff', boxShadow: '0 4px 32px rgba(0,0,0,0.15)', borderRadius: '1rem', color: '#222' }}>
                  <DialogHeader>
                    <DialogTitle>Create Social Media Post</DialogTitle>
                    <DialogDescription>
                      Create and schedule content for your social media platforms
                    </DialogDescription>
                  </DialogHeader>
                  <Form {...socialPostForm}>
                    <form onSubmit={socialPostForm.handleSubmit(handleCreateSocialPost)} className="space-y-4">
                      <FormField
                        control={socialPostForm.control}
                        name="platform"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Platform</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select platform" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="facebook">Facebook</SelectItem>
                                <SelectItem value="twitter">Twitter</SelectItem>
                                <SelectItem value="linkedin">LinkedIn</SelectItem>
                                <SelectItem value="instagram">Instagram</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={socialPostForm.control}
                        name="content"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Content</FormLabel>
                            <FormControl>
                              <Textarea 
                                placeholder="What's happening with TechFlow R&D..."
                                className="min-h-[100px]"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={socialPostForm.control}
                        name="imageUrl"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Image URL (Optional)</FormLabel>
                            <FormControl>
                              <Input placeholder="https://example.com/image.jpg" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={socialPostForm.control}
                        name="scheduledFor"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Schedule For (Optional)</FormLabel>
                            <FormControl>
                              <Input type="datetime-local" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <Button 
                        type="submit" 
                        className="w-full tech-gradient text-white"
                        disabled={socialPostsLoading}
                      >
                        {socialPostsLoading ? "Creating..." : "Create Post"}
                      </Button>
                    </form>
                  </Form>
                </DialogContent>
              </Dialog>
            </div>

            <div className="grid gap-4">
              {socialPosts?.map((post: any) => (
                <Card key={post.id} className="bg-white/60 backdrop-blur-sm border-0 shadow-lg">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <Globe className="w-4 h-4 text-blue-600" />
                          <span className="font-medium capitalize">{post.platform}</span>
                          <Badge variant={
                            post.status === "published" ? "default" :
                            post.status === "scheduled" ? "secondary" : 
                            "outline"
                          }>
                            {post.status}
                          </Badge>
                        </div>
                        <p className="text-gray-700 mb-3">{post.content}</p>
                        <div className="flex items-center gap-4 text-sm text-gray-500">
                          <span>Created: {new Date(post.createdAt).toLocaleDateString()}</span>
                          {post.scheduledFor && (
                            <span>Scheduled: {new Date(post.scheduledFor).toLocaleDateString()}</span>
                          )}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        {post.status === "draft" && (
                          <Button 
                            size="sm" 
                            onClick={() => publishPostMutation.mutate(post.id)}
                            disabled={publishPostMutation.isPending}
                            className="tech-gradient text-white"
                          >
                            <Send className="w-4 h-4" />
                          </Button>
                        )}
                        <Button size="sm" variant="outline">
                          <Edit2 className="w-4 h-4" />
                        </Button>
                        <Button size="sm" variant="outline">
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Appointments Management */}
          <TabsContent value="appointments" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-900">Appointment Management</h2>
            </div>

            {appointmentsLoading ? (
              <Card className="bg-white/60 backdrop-blur-sm border-0 shadow-lg">
                <CardContent className="p-6 text-center text-gray-500">
                  Loading appointments...
                </CardContent>
              </Card>
            ) : appointmentsError ? (
              <Card className="bg-white/60 backdrop-blur-sm border-0 shadow-lg">
                <CardContent className="p-6 text-center text-red-500">
                  Error loading appointments: {(appointmentsError as Error).message}
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4">
                {console.log("Rendering appointments section with data:", appointments)}
                {!appointments || appointments.length === 0 ? (
                <Card className="bg-white/60 backdrop-blur-sm border-0 shadow-lg">
                  <CardContent className="p-6 text-center text-gray-500">
                    No appointments found
                  </CardContent>
                </Card>
              ) : (
                appointments.map((appointment: any) => (
                <Card key={appointment.id} className="bg-white/60 backdrop-blur-sm border-0 shadow-lg">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <User className="w-4 h-4 text-blue-600" />
                          <span className="font-medium">{appointment.client_name || appointment.clientName}</span>
                          <Badge variant={
                            appointment.status === "confirmed" ? "default" :
                            appointment.status === "cancelled" ? "destructive" : 
                            "secondary"
                          }>
                            {appointment.status}
                          </Badge>
                        </div>
                        <div className="grid grid-cols-2 gap-4 text-sm text-gray-600">
                          <div className="flex items-center gap-2">
                            <Mail className="w-4 h-4" />
                            {appointment.client_email || appointment.clientEmail}
                          </div>
                          {appointment.company && (
                            <div className="flex items-center gap-2">
                              <Building className="w-4 h-4" />
                              {appointment.company}
                            </div>
                          )}
                          <div className="flex items-center gap-2">
                            <Clock className="w-4 h-4" />
                            {appointment.duration} minutes
                          </div>
                        </div>
                        <div className="mt-3">
                          <p className="text-sm font-medium text-gray-700">Type: {appointment.appointment_type || appointment.appointmentType}</p>
                          <p className="text-sm text-gray-600">Date: {new Date(appointment.date).toLocaleString()}</p>
                          {appointment.notes && (
                            <p className="text-sm text-gray-600 mt-1">Notes: {appointment.notes}</p>
                          )}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        {appointment.status === "scheduled" && (
                          <>
                            <Button 
                              size="sm" 
                              onClick={() => confirmAppointmentMutation.mutate(appointment.id)}
                              disabled={confirmAppointmentMutation.isPending}
                              className="tech-gradient text-white"
                            >
                              <CheckCircle className="w-4 h-4" />
                            </Button>
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => cancelAppointmentMutation.mutate(appointment.id)}
                              disabled={cancelAppointmentMutation.isPending}
                            >
                              <XCircle className="w-4 h-4" />
                            </Button>
                          </>
                        )}
                        <Button size="sm" variant="outline">
                          <Edit2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
              </div>
          </TabsContent>

          {/* Activity Logs */}
          <TabsContent value="activity" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-900">System Activity</h2>
            </div>

            <Card className="bg-white/60 backdrop-blur-sm border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="w-5 h-5 text-green-600" />
                  Recent Admin Actions
                </CardTitle>
                <CardDescription>
                  Track all administrative activities and system changes
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {Array.isArray(adminLogs) ? adminLogs.map((log: any) => (
                    <div key={log.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div>
                        <p className="font-medium text-gray-900">
                          {log.action} {log.resource}
                        </p>
                        <p className="text-sm text-gray-600">User ID: {log.userId}</p>
                        <p className="text-xs text-gray-500">
                          {new Date(log.createdAt).toLocaleString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-gray-600">Resource ID: {log.resourceId}</p>
                        <p className="text-xs text-gray-500">IP: {log.ipAddress}</p>
                      </div>
                    </div>
                  )) : null}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Resources Tab */}
            <TabsContent value="resources">
              <div className="space-y-4">
                <ResourceManagement resources={resources} />
              </div>
            </TabsContent>

            {/* Appointments Tab */}
            <TabsContent value="appointments">
              <div className="space-y-4">
                <AppointmentManagement />
              </div>
            </TabsContent>

          {/* Events Tab - existing content */}
          <TabsContent value="events">
            <p className="text-gray-600">Event management interface (existing functionality)</p>
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-900">System Settings</h2>
            </div>
            <Card className="bg-white/60 backdrop-blur-sm border-0 shadow-lg">
              <CardContent className="p-6">
                <p className="text-gray-600">System configuration and settings management</p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}