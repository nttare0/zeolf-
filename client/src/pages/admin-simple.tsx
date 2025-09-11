import { useEffect, useState, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch } from "@/store";
import { fetchResources, addResource, setResources, deleteResource, publishResource, unpublishResource, updateResource } from "@/slices/resourcesSlice";
import { fetchSocialPosts, addSocialPost, deleteSocialPost, publishSocialPost, unpublishSocialPost } from "@/slices/socialPostsSlice";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import type { Appointment } from "../../../shared/types";

interface SocialPost {
  id: number;
  platform: string;
  content: string;
  imageUrl?: string;
  scheduledFor?: string;
  status: 'draft' | 'published' | 'scheduled';
  createdAt: number;
  updatedAt: number;
}
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { CreatePostButton } from "@/components/ActionButtons";
import { 
  BarChart3, 
  Users, 
  FileText, 
  Calendar, 
  Mail, 
  Plus,
  Edit2,
  Trash2,
  Settings,
  Share2,
  Clock,
  Phone,
  Building,
  CheckCircle,
  XCircle,
  Activity,
  Globe,
  Send,
  User,
  Download
} from "lucide-react";
import { SimpleAppointmentList } from "@/components/SimpleAppointmentList";
import { HeroImageManagement } from "@/components/HeroImageManagement";

export default function AdminSimple() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading, logout } = useAuth();
  const [selectedTab, setSelectedTab] = useState("overview");
  const dispatch: AppDispatch = useDispatch();
  const [initialLoadDone, setInitialLoadDone] = useState(false);
  const [editingPost, setEditingPost] = useState<SocialPost | null>(null);
  // Removed sessionTimeout state as we're using refs instead
  const resetTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const [resourceDialogOpen, setResourceDialogOpen] = useState(false);
  const [postDialogOpen, setPostDialogOpen] = useState(false);
  
  const testToast = () => {
    toast({
      title: "Test Notification",
      description: "This is a test toast notification",
      variant: "default"
    });
  };
  
  const socialPosts = useSelector((state: any) => state.socialPosts.posts);
  const resources = useSelector((state: any) => state.resources.resources);
  // Ensure resources is always an array
  const resourcesArray = Array.isArray(resources) ? resources : [];

  // Fetch appointments using React Query
  const { data: appointmentsResponse, isLoading: appointmentsLoading } = useQuery({
    queryKey: ["/api/appointments"],
    queryFn: () => apiRequest("GET", "/api/appointments"),
    enabled: isAuthenticated,
  });

  // Handle API response - appointments could be Response object or Appointment array
  const appointments: Appointment[] = Array.isArray(appointmentsResponse) 
    ? appointmentsResponse 
    : [];
    
  // No need to log appointments
  useEffect(() => {
    // Effect runs when appointments change
  }, [appointments]);


  const [newPost, setNewPost] = useState({
    platform: "",
    content: "",
    imageUrl: "",
    scheduledFor: ""
  });

  const [newResource, setNewResource] = useState({
    title: "",
    description: "",
    type: "",
    category: "",
    author: "",
    readTime: "",
    fileUrl: ""
  });

  const [editingResource, setEditingResource] = useState<any | null>(null);
  const [editResource, setEditResource] = useState({
    id: null,
    title: "",
    description: "",
    type: "",
    category: "",
    author: "",
    readTime: "",
    fileUrl: ""
  });

  // Combined authentication and data fetching effect
  useEffect(() => {
    // Handle loading state
    if (isLoading) {
      return;
    }
    
    // Handle unauthenticated state
    if (!isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "Please log in to access the admin panel",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/login";
      }, 500);
      return;
    }
    
    // Handle authenticated state - fetch data if not already done
    if (!initialLoadDone) {
      dispatch(fetchResources());
      dispatch(fetchSocialPosts());
      setInitialLoadDone(true);
    }
  }, [dispatch, isAuthenticated, isLoading, toast]);
  
  // Separate effect for session timeout management
  // Create a stable reference to the timeout ID outside the effect
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  
  useEffect(() => {
    // Set up session timeout - automatically log out after 30 minutes of inactivity
    const resetSessionTimeout = () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      
      // Set new timeout - 30 minutes
      const newTimeout = setTimeout(() => {
        toast({
          title: "Session Expired",
          description: "Your session has expired due to inactivity",
          variant: "destructive",
        });
        logout();
      }, 30 * 60 * 1000); // 30 minutes
      
      timeoutRef.current = newTimeout;
      // We don't need to use state for this since we have the ref
      // This was causing the infinite loop
      // setSessionTimeout(newTimeout);
    };
    
    // Initial setup
    resetSessionTimeout();
    
    // Add event listeners to reset timeout on user activity
    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart'];
    
    // Use a stable function reference for event handling
    const resetTimeoutOnActivity = () => {
      // Use a throttled version to prevent excessive calls
      if (!resetTimeoutRef.current) {
        resetTimeoutRef.current = setTimeout(() => {
          resetSessionTimeout();
          resetTimeoutRef.current = null;
        }, 1000); // Throttle to once per second
      }
    };
    
    events.forEach(event => {
      document.addEventListener(event, resetTimeoutOnActivity);
    });
    
    // Cleanup
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      
      if (resetTimeoutRef.current) {
        clearTimeout(resetTimeoutRef.current);
      }
      
      events.forEach(event => {
        document.removeEventListener(event, resetTimeoutOnActivity);
      });
    };
  }, [logout, toast]); // sessionTimeout is no longer needed in dependencies

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center flex-col bg-white text-black">
        <div className="text-lg font-bold mb-4">Authentication Failed</div>
        <div className="text-md mb-2">Please check the server connection and try again.</div>
        <Button onClick={() => window.location.href = '/login'} className="mt-4">
          Go to Login
        </Button>
      </div>
    );
  }

  const handleCreatePost = (): void => {
    if (!newPost.platform || !newPost.content) {
      toast({
        title: "Error",
        description: "Platform and content are required",
        variant: "destructive"
      });
      return;
    }

    // Store the current post data before dispatching to avoid state updates in callbacks
    const postData = {
      platform: newPost.platform,
      content: newPost.content,
      imageUrl: newPost.imageUrl,
      scheduledFor: newPost.scheduledFor
    };
    
    dispatch(addSocialPost(postData)).then(() => {
      dispatch(fetchSocialPosts());
      setNewPost({ platform: "", content: "", imageUrl: "", scheduledFor: "" });
      // Close the dialog after successful submission
      setPostDialogOpen(false);
      toast({
        title: "Success",
        description: "Social media post created successfully"
      });
    });
  };

  const handlePublishPost = (postId: number): void => {
    dispatch(publishSocialPost(postId))
      .unwrap()
      .then(() => {
        toast({
          title: "Success",
          description: "Post published successfully"
        });
        dispatch(fetchSocialPosts());
      })
      .catch((error) => {
        toast({
          title: "Error",
          description: `Failed to publish post: ${error}`,
          variant: "destructive"
        });
      });
  };

  const handleUnpublishPost = (postId: number): void => {
    dispatch(unpublishSocialPost(postId))
      .unwrap()
      .then(() => {
        toast({
          title: "Success",
          description: "Post unpublished successfully"
        });
        dispatch(fetchSocialPosts());
      })
      .catch((error) => {
        toast({
          title: "Error",
          description: `Failed to unpublish post: ${error}`,
          variant: "destructive"
        });
      });
  };

  const handleDeletePost = (postId: number): void => {
    dispatch(deleteSocialPost(postId))
      .unwrap()
      .then(() => {
        toast({
          title: "Success",
          description: "Post deleted successfully"
        });
        dispatch(fetchSocialPosts());
      })
      .catch((error) => {
        toast({
          title: "Error",
          description: `Failed to delete post: ${error}`,
          variant: "destructive"
        });
      });
  };

  const handleEditPost = (post: SocialPost): void => {
    setEditingPost(post);
    setNewPost({
      platform: post.platform,
      content: post.content,
      imageUrl: post.imageUrl || "",
      scheduledFor: post.scheduledFor || ""
    });
  };

  const handleUpdatePost = (): void => {
    if (!editingPost) return;
    
    // For now, we'll delete the old post and create a new one
    // In a real application, you would have an updateSocialPost action
    dispatch(deleteSocialPost(editingPost.id))
      .unwrap()
      .then(() => {
        // Store the current post data before dispatching to avoid state updates in callbacks
        const postData = {
          platform: newPost.platform,
          content: newPost.content,
          imageUrl: newPost.imageUrl,
          scheduledFor: newPost.scheduledFor
        };
        
        dispatch(addSocialPost(postData)).then(() => {
          setEditingPost(null);
          setNewPost({ platform: "", content: "", imageUrl: "", scheduledFor: "" });
          // Close the dialog after successful submission
          setPostDialogOpen(false);
          dispatch(fetchSocialPosts());
          toast({
            title: "Success",
            description: "Social media post updated successfully"
          });
        });
      })
      .catch((error) => {
        toast({
          title: "Error",
          description: `Failed to update post: ${error}`,
          variant: "destructive"
        });
      });
  };

  const handleCancelPostEdit = (): void => {
    setEditingPost(null);
    setNewPost({ platform: "", content: "", imageUrl: "", scheduledFor: "" });
  };

  const handleConfirmAppointment = (appointmentId: number): void => {
    // TODO: Implement backend update for appointment confirmation
    // For now, just show a success message
    toast({
      title: "Success",
      description: "Appointment confirmed"
    });
  };

  const handleCancelAppointment = (appointmentId: number): void => {
    // TODO: Implement backend update for appointment cancellation
    // For now, just show a success message
    toast({
      title: "Success",
      description: "Appointment cancelled"
    });
  };

  
  const handleCreateResource = (): void => {
    if (!newResource.title || !newResource.description || !newResource.type || !newResource.category || !newResource.author) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive"
      });
      return;
    }

    dispatch(addResource({
      title: newResource.title,
      description: newResource.description,
      type: newResource.type,
      category: newResource.category,
      author: newResource.author
    })).then(() => {
      dispatch(fetchResources());
      setNewResource({
        title: "",
        description: "",
        type: "",
        category: "",
        author: "",
        readTime: "",
        fileUrl: ""
      });
      // Close the dialog after successful submission
      setResourceDialogOpen(false);
      toast({
        title: "Success",
        description: "Resource created successfully"
      });
    });
  };

  const handlePublishResource = (resourceId: number): void => {
    dispatch(publishResource(resourceId))
      .unwrap()
      .then(() => {
        toast({
          title: "Success",
          description: "Resource published successfully"
        });
        dispatch(fetchResources());
      })
      .catch((error) => {
        toast({
          title: "Error",
          description: `Failed to publish resource: ${error}`,
          variant: "destructive"
        });
      });
  };

  const handleUnpublishResource = (resourceId: number): void => {
    dispatch(unpublishResource(resourceId))
      .unwrap()
      .then(() => {
        toast({
          title: "Success",
          description: "Resource unpublished successfully"
        });
        dispatch(fetchResources());
      })
      .catch((error) => {
        toast({
          title: "Error",
          description: `Failed to unpublish resource: ${error}`,
          variant: "destructive"
        });
      });
  };

  const handleDeleteResource = (resourceId: number): void => {
    dispatch(deleteResource(resourceId))
      .unwrap()
      .then(() => {
        toast({
          title: "Success",
          description: "Resource deleted successfully"
        });
        dispatch(fetchResources());
      })
      .catch((error) => {
        toast({
          title: "Error",
          description: `Failed to delete resource: ${error}`,
          variant: "destructive"
        });
        console.error("Delete resource error:", error);
      });
  };

  const handleDownloadResource = (resourceId: number): void => {
    const updatedResources = resourcesArray.map((resource: any) =>
      resource.id === resourceId
        ? { ...resource, downloads: (resource.downloads || 0) + 1 }
        : resource
    );
    dispatch(setResources(updatedResources));
    toast({
      title: "Download Started",
      description: "Resource download tracked"
    });
  };

  const handleEditResource = (resource: any): void => {
    setEditingResource(resource);
    setEditResource({
      id: resource.id,
      title: resource.title,
      description: resource.description,
      type: resource.type,
      category: resource.category,
      author: resource.author,
      readTime: resource.readTime,
      fileUrl: resource.fileUrl
    });
  };

  const handleUpdateResource = (): void => {
    if (!editResource.title || !editResource.description || !editResource.type || !editResource.category || !editResource.author) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive"
      });
      return;
    }

    if (!editResource.id) return;

    dispatch(updateResource({
      id: editResource.id,
      title: editResource.title,
      description: editResource.description,
      type: editResource.type,
      category: editResource.category,
      author: editResource.author
    }))
      .unwrap()
      .then(() => {
        setEditingResource(null);
        // Close the edit resource dialog
        setEditResource({
          id: null,
          title: "",
          description: "",
          type: "",
          category: "",
          author: "",
          readTime: "",
          fileUrl: ""
        });
        dispatch(fetchResources());
        toast({
          title: "Success",
          description: "Resource updated successfully"
        });
      })
      .catch((error) => {
        toast({
          title: "Error",
          description: `Failed to update resource: ${error}`,
          variant: "destructive"
        });
      });
  };

  const handleCancelEdit = (): void => {
    setEditingResource(null);
    setEditResource({
      id: null,
      title: "",
      description: "",
      type: "",
      category: "",
      author: "",
      readTime: "",
      fileUrl: ""
    });
    toast({
      title: "Info",
      description: "Edit cancelled"
    });
  };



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

  const handleLogout = (): void => {
    toast({
      title: "Logging out",
      description: "You are being logged out",
    });
    
    // Use the logout function from useAuth hook which handles the redirect
    logout();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Zeolf Administrator Center
            </h1>
            <p className="text-gray-600 mt-2">Comprehensive management dashboard for all platform operations</p>
          </div>
          <button
            onClick={handleLogout}
            className="px-4 py-2 rounded bg-red-600 text-white font-semibold hover:bg-red-700 transition"
            title="Logout"
          >
            Logout
          </button>
        </div>

        <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-6 bg-white/50 backdrop-blur-sm">
            <TabsTrigger value="overview" className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="resources" className="flex items-center gap-2">
              <FileText className="w-4 h-4" />
              Resources
            </TabsTrigger>
            <TabsTrigger value="social" className="flex items-center gap-2">
              <Share2 className="w-4 h-4" />
              Social Media
            </TabsTrigger>
            <TabsTrigger value="appointments" className="flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              Appointments
            </TabsTrigger>
            <TabsTrigger value="activity" className="flex items-center gap-2">
              <Activity className="w-4 h-4" />
              Activity
            </TabsTrigger>
            <TabsTrigger value="settings" className="flex items-center gap-2">
              <Settings className="w-4 h-4" />
              Settings
            </TabsTrigger>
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
                  <div className="text-2xl font-bold text-gray-900">{resourcesArray.length}</div>
                  <p className="text-xs text-gray-500 mt-1">Research materials</p>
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
                  <div className="text-2xl font-bold text-gray-900">{socialPosts.length}</div>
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
                  <div className="text-2xl font-bold text-gray-900">{appointments.length}</div>
                  <p className="text-xs text-gray-500 mt-1">Scheduled meetings</p>
                </CardContent>
              </Card>

              <Card className="bg-white/60 backdrop-blur-sm border-0 shadow-lg">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm font-medium text-gray-600">Engagement</CardTitle>
                    <Users className="w-4 h-4 text-orange-600" />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-gray-900">65</div>
                  <p className="text-xs text-gray-500 mt-1">Total interactions</p>
                </CardContent>
              </Card>

              <Card className="bg-white/60 backdrop-blur-sm border-0 shadow-lg">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm font-medium text-gray-600">System Status</CardTitle>
                    <Activity className="w-4 h-4 text-blue-600" />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-green-600">Online</div>
                  <p className="text-xs text-gray-500 mt-1">All systems operational</p>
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
                  {appointmentsLoading ? (
                    <div className="text-center py-8">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 mx-auto mb-4"></div>
                      <p className="text-gray-600">Loading appointments...</p>
                    </div>
                  ) : appointments.length === 0 ? (
                    <div className="text-center py-8">
                      <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-600">No appointments found</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {appointments.slice(0, 3).map((appointment) => (
                        <div key={appointment.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <div>
                            <p className="font-medium text-gray-900">{appointment.clientName}</p>
                            <p className="text-sm text-gray-600">{appointment.appointmentType}</p>
                            <p className="text-xs text-gray-500">
                              {new Date(appointment.date).toLocaleDateString()}
                            </p>
                          </div>
                          <Badge variant={
                            appointment.status === "confirmed" ? "default" :
                            appointment.status === "cancelled" ? "destructive" : 
                            "secondary"
                          }>
                            {appointment.status}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  )}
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
                    {socialPosts.slice(0, 3).map((post: any) => (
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

          {/* Resource Management */}
          <TabsContent value="resources" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-900">Resource Management</h2>
              <Dialog open={resourceDialogOpen} onOpenChange={setResourceDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="tech-gradient text-white">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Resource
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Create New Resource</DialogTitle>
                    <DialogDescription>
                      Add research papers, whitepapers, case studies, and other publications
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 max-h-96 overflow-y-auto">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-medium">Title *</label>
                        <Input
                          placeholder="Enter resource title"
                          value={newResource.title}
                          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewResource({...newResource, title: e.target.value})}
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium">Author *</label>
                        <Input 
                          placeholder="Dr. John Smith"
                          value={newResource.author}
                          onChange={(e) => setNewResource({...newResource, author: e.target.value})}
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-sm font-medium">Description *</label>
                      <Textarea 
                        placeholder="Comprehensive overview of the resource content, methodology, and key findings..."
                        className="min-h-[80px]"
                        value={newResource.description}
                        onChange={(e) => setNewResource({...newResource, description: e.target.value})}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-medium">Type *</label>
                        <Select value={newResource.type} onValueChange={(value) => setNewResource({...newResource, type: value})}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select resource type" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="research_paper">Research Paper</SelectItem>
                            <SelectItem value="whitepaper">Whitepaper</SelectItem>
                            <SelectItem value="case_study">Case Study</SelectItem>
                            <SelectItem value="industry_report">Industry Report</SelectItem>
                            <SelectItem value="technical_brief">Technical Brief</SelectItem>
                            <SelectItem value="webinar">Webinar Recording</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <label className="text-sm font-medium">Category *</label>
                        <Select value={newResource.category} onValueChange={(value) => setNewResource({...newResource, category: value})}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select category" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Healthcare">Healthcare</SelectItem>
                            <SelectItem value="Energy">Energy</SelectItem>
                            <SelectItem value="Technology">Technology</SelectItem>
                            <SelectItem value="Manufacturing">Manufacturing</SelectItem>
                            <SelectItem value="Aerospace">Aerospace</SelectItem>
                            <SelectItem value="Finance">Finance</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-medium">Read Time</label>
                        <Input 
                          placeholder="e.g., 15 min read"
                          value={newResource.readTime}
                          onChange={(e) => setNewResource({...newResource, readTime: e.target.value})}
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium">File URL</label>
                        <Input 
                          placeholder="https://example.com/document.pdf"
                          value={newResource.fileUrl}
                          onChange={(e) => setNewResource({...newResource, fileUrl: e.target.value})}
                        />
                      </div>
                    </div>
                    <Button 
                      onClick={handleCreateResource}
                      className="w-full tech-gradient text-white"
                    >
                      Create Resource
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            <div className="grid gap-4">
              {resourcesArray.map((resource: any) => (
                <Card key={resource.id} className="bg-white/60 backdrop-blur-sm border-0 shadow-lg">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <FileText className="w-4 h-4 text-blue-600" />
                          <span className="font-medium text-lg text-gray-900">{resource.title}</span>
                          <Badge variant={
                            resource.status === "published" ? "default" : "outline"
                          }>
                            {resource.status}
                          </Badge>
                        </div>
                        <p className="text-gray-700 mb-3">{resource.description}</p>
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 text-sm text-gray-600 mb-3">
                          <div>
                            <span className="font-medium">Type:</span> {resource.type ? resource.type.replace('_', ' ') : 'N/A'}
                          </div>
                          <div>
                            <span className="font-medium">Category:</span> {resource.category}
                          </div>
                          <div>
                            <span className="font-medium">Author:</span> {resource.author}
                          </div>
                          <div>
                            <span className="font-medium">Downloads:</span> {resource.downloads}
                          </div>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-gray-500">
                          <span>{resource.readTime}</span>
                          {resource.publishedAt && (
                            <span>Published: {new Date(resource.publishedAt).toLocaleDateString()}</span>
                          )}
                        </div>
                      </div>
                      <div className="flex gap-2 ml-4">
                        {resource.fileUrl && (
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => handleDownloadResource(resource.id)}
                            title="Download Resource"
                          >
                            <Download className="w-4 h-4" />
                          </Button>
                        )}
                        {resource.status === "draft" ? (
                          <Button 
                            size="sm" 
                            onClick={() => handlePublishResource(resource.id)}
                            className="tech-gradient text-white"
                            title="Publish Resource"
                          >
                            <Send className="w-4 h-4" />
                          </Button>
                        ) : (
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => handleUnpublishResource(resource.id)}
                            title="Unpublish Resource"
                          >
                            <XCircle className="w-4 h-4" />
                          </Button>
                        )}
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button 
                              size="sm" 
                              variant="outline" 
                              title="Edit Resource"
                              onClick={() => handleEditResource(resource)}
                            >
                              <Edit2 className="w-4 h-4" />
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-2xl">
                            <DialogHeader>
                              <DialogTitle>Edit Resource</DialogTitle>
                              <DialogDescription>
                                Update resource information and metadata
                              </DialogDescription>
                            </DialogHeader>
                            <div className="space-y-4 max-h-96 overflow-y-auto">
                              <div className="grid grid-cols-2 gap-4">
                                <div>
                                  <label className="text-sm font-medium">Title *</label>
                                  <Input 
                                    placeholder="Enter resource title"
                                    value={editResource.title}
                                    onChange={(e) => setEditResource({...editResource, title: e.target.value})}
                                  />
                                </div>
                                <div>
                                  <label className="text-sm font-medium">Author *</label>
                                  <Input 
                                    placeholder="Dr. John Smith"
                                    value={editResource.author}
                                    onChange={(e) => setEditResource({...editResource, author: e.target.value})}
                                  />
                                </div>
                              </div>
                              <div>
                                <label className="text-sm font-medium">Description *</label>
                                <Textarea 
                                  placeholder="Comprehensive overview of the resource content..."
                                  className="min-h-[80px]"
                                  value={editResource.description}
                                  onChange={(e) => setEditResource({...editResource, description: e.target.value})}
                                />
                              </div>
                              <div className="grid grid-cols-2 gap-4">
                                <div>
                                  <label className="text-sm font-medium">Type *</label>
                                  <Select value={editResource.type} onValueChange={(value) => setEditResource({...editResource, type: value})}>
                                    <SelectTrigger>
                                      <SelectValue placeholder="Select resource type" />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="research_paper">Research Paper</SelectItem>
                                      <SelectItem value="whitepaper">Whitepaper</SelectItem>
                                      <SelectItem value="case_study">Case Study</SelectItem>
                                      <SelectItem value="industry_report">Industry Report</SelectItem>
                                      <SelectItem value="technical_brief">Technical Brief</SelectItem>
                                      <SelectItem value="webinar">Webinar Recording</SelectItem>
                                    </SelectContent>
                                  </Select>
                                </div>
                                <div>
                                  <label className="text-sm font-medium">Category *</label>
                                  <Select value={editResource.category} onValueChange={(value) => setEditResource({...editResource, category: value})}>
                                    <SelectTrigger>
                                      <SelectValue placeholder="Select category" />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="Healthcare">Healthcare</SelectItem>
                                      <SelectItem value="Energy">Energy</SelectItem>
                                      <SelectItem value="Technology">Technology</SelectItem>
                                      <SelectItem value="Manufacturing">Manufacturing</SelectItem>
                                      <SelectItem value="Aerospace">Aerospace</SelectItem>
                                      <SelectItem value="Finance">Finance</SelectItem>
                                    </SelectContent>
                                  </Select>
                                </div>
                              </div>
                              <div className="grid grid-cols-2 gap-4">
                                <div>
                                  <label className="text-sm font-medium">Read Time</label>
                                  <Input 
                                    placeholder="e.g., 15 min read"
                                    value={editResource.readTime}
                                    onChange={(e) => setEditResource({...editResource, readTime: e.target.value})}
                                  />
                                </div>
                                <div>
                                  <label className="text-sm font-medium">File URL</label>
                                  <Input 
                                    placeholder="https://example.com/document.pdf"
                                    value={editResource.fileUrl}
                                    onChange={(e) => setEditResource({...editResource, fileUrl: e.target.value})}
                                  />
                                </div>
                              </div>
                              <div className="flex gap-2">
                                <Button 
                                  onClick={handleUpdateResource}
                                  className="flex-1 tech-gradient text-white"
                                >
                                  Update Resource
                                </Button>
                                <Button 
                                  onClick={handleCancelEdit}
                                  variant="outline"
                                  className="flex-1"
                                >
                                  Cancel
                                </Button>
                              </div>
                            </div>
                          </DialogContent>
                        </Dialog>
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => handleDeleteResource(resource.id)}
                          title="Delete Resource"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            <Card className="bg-white/60 backdrop-blur-sm border-0 shadow-lg mt-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-blue-600" />
                  Resource Analytics
                </CardTitle>
                <CardDescription>
                  Download statistics and publication metrics
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">
                      {resources.reduce((total: number, resource: { downloads: number }) => total + resource.downloads, 0)}
                    </div>
                    <p className="text-sm text-gray-600">Total Downloads</p>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">
                      {resources.filter((r: any) => r.status === "published").length}
                    </div>
                    <p className="text-sm text-gray-600">Published Resources</p>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-orange-600">
                      {resources.filter((r: any) => r.status === "draft").length}
                    </div>
                    <p className="text-sm text-gray-600">Draft Resources</p>
                  </div>
                </div>
                <div className="mt-6">
                  <h4 className="font-medium text-gray-900 mb-3">Top Downloaded Resources</h4>
                  <div className="space-y-2">
                    {[...resources]
                      .sort((a, b) => b.downloads - a.downloads)
                      .slice(0, 3)
                      .map((resource) => (
                        <div key={resource.id} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                          <span className="text-sm font-medium">{resource.title}</span>
                          <span className="text-sm text-gray-600">{resource.downloads} downloads</span>
                        </div>
                      ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Social Media Management */}
          <TabsContent value="social" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-900">Social Media Management</h2>
              <Dialog open={postDialogOpen} onOpenChange={setPostDialogOpen}>
                <DialogTrigger asChild>
                  <CreatePostButton />
                </DialogTrigger>
                <DialogContent className="max-w-md">
                  <DialogHeader>
                    <DialogTitle>{editingPost ? "Edit Social Media Post" : "Create Social Media Post"}</DialogTitle>
                    <DialogDescription>
                      {editingPost ? "Update your existing post" : "Create and schedule content for your social media platforms"}
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium">Platform</label>
                      <Select value={newPost.platform} onValueChange={(value) => setNewPost({...newPost, platform: value})}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select platform" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Facebook">Facebook</SelectItem>
                          <SelectItem value="Twitter">Twitter</SelectItem>
                          <SelectItem value="LinkedIn">LinkedIn</SelectItem>
                          <SelectItem value="Instagram">Instagram</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <label className="text-sm font-medium">Content</label>
                      <Textarea 
                        placeholder="What's happening with TechFlow R&D..."
                        className="min-h-[100px]"
                        value={newPost.content}
                        onChange={(e) => setNewPost({...newPost, content: e.target.value})}
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium">Image URL (Optional)</label>
                      <Input 
                        placeholder="https://example.com/image.jpg"
                        value={newPost.imageUrl}
                        onChange={(e) => setNewPost({...newPost, imageUrl: e.target.value})}
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium">Schedule For (Optional)</label>
                      <Input 
                        type="datetime-local"
                        value={newPost.scheduledFor}
                        onChange={(e) => setNewPost({...newPost, scheduledFor: e.target.value})}
                      />
                    </div>
                    {editingPost ? (
                      <div className="flex gap-2">
                        <Button 
                          onClick={handleCancelPostEdit}
                          variant="outline"
                          className="flex-1"
                        >
                          Cancel
                        </Button>
                        <Button 
                          onClick={handleUpdatePost}
                          className="flex-1 tech-gradient text-white"
                        >
                          Update Post
                        </Button>
                      </div>
                    ) : (
                      <Button 
                        onClick={handleCreatePost}
                        className="w-full tech-gradient text-white"
                      >
                        Create Post
                      </Button>
                    )}
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            <div className="grid gap-4">
              {socialPosts.map((post: any) => (
                <Card key={post.id} className="bg-white/60 backdrop-blur-sm border-0 shadow-lg">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <Globe className="w-4 h-4 text-blue-600" />
                          <span className="font-medium">{post.platform}</span>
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
                            onClick={() => handlePublishPost(post.id)}
                            className="tech-gradient text-white"
                          >
                            <Send className="w-4 h-4" />
                          </Button>
                        )}
                        {post.status === "published" && (
                          <Button 
                            size="sm" 
                            onClick={() => handleUnpublishPost(post.id)}
                            variant="outline"
                          >
                            <XCircle className="w-4 h-4" />
                          </Button>
                        )}
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => handleEditPost(post)}
                        >
                          <Edit2 className="w-4 h-4" />
                        </Button>
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => handleDeletePost(post.id)}
                        >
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
              <Button size="sm">
                <Plus className="h-4 w-4 mr-2" /> New Appointment
              </Button>
            </div>
            
            <Card>
              <CardContent className="p-6">
                <Tabs defaultValue="all">
                  <TabsList className="grid w-full grid-cols-4">
                    <TabsTrigger value="all">All</TabsTrigger>
                    <TabsTrigger value="contact">Contact Form</TabsTrigger>
                    <TabsTrigger value="homepage">Home Page</TabsTrigger>
                    <TabsTrigger value="admin">Admin Created</TabsTrigger>
                  </TabsList>
                  <div className="mt-6">
                    <TabsContent value="all" className="space-y-4">
                      <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-medium">All Appointments ({appointments?.length || 0})</h3>
                      </div>
                      <SimpleAppointmentList appointments={appointments || []} isLoading={appointmentsLoading} />
                    </TabsContent>
                    
                    <TabsContent value="contact" className="space-y-4">
                      <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-medium">Contact Form Appointments</h3>
                      </div>
                      <SimpleAppointmentList 
                        appointments={(appointments || []).filter(appointment => 
                          appointment.notes && appointment.notes.includes("[Contact Form]"))} 
                        isLoading={appointmentsLoading} 
                      />
                    </TabsContent>
                    
                    <TabsContent value="homepage" className="space-y-4">
                      <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-medium">Home Page Appointments</h3>
                      </div>
                      <SimpleAppointmentList 
                        appointments={(appointments || []).filter(appointment => 
                          appointment.appointmentType === "Home Page")} 
                        isLoading={appointmentsLoading} 
                      />
                    </TabsContent>
                    
                    <TabsContent value="admin" className="space-y-4">
                      <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-medium">Admin Created Appointments</h3>
                      </div>
                      <SimpleAppointmentList 
                        appointments={(appointments || []).filter(appointment => 
                          appointment.notes && appointment.notes.includes("[Admin]"))} 
                        isLoading={appointmentsLoading} 
                      />
                    </TabsContent>
                  </div>
                </Tabs>
              </CardContent>
            </Card>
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
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900">Created social media post</p>
                      <p className="text-sm text-gray-600">LinkedIn post about quantum computing</p>
                      <p className="text-xs text-gray-500">2 hours ago</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900">Confirmed appointment</p>
                      <p className="text-sm text-gray-600">Meeting with BioTech Innovations</p>
                      <p className="text-xs text-gray-500">4 hours ago</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900">Updated system settings</p>
                      <p className="text-sm text-gray-600">Modified notification preferences</p>
                      <p className="text-xs text-gray-500">1 day ago</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-900">System Settings</h2>
            </div>
            
            {/* Hero Images Management */}
            <HeroImageManagement />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}