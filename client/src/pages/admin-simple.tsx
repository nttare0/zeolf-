import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch } from "@/store";
import { fetchResources, addResource, setResources } from "@/slices/resourcesSlice";
import { fetchSocialPosts, addSocialPost } from "@/slices/socialPostsSlice";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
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

export default function AdminSimple() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();
  const [selectedTab, setSelectedTab] = useState("overview");
  
  // Import AppDispatch from your store file
  // import { AppDispatch } from "@/store";
  const dispatch: AppDispatch = useDispatch();
  const socialPosts = useSelector((state: any) => state.socialPosts.posts);
  const resources = useSelector((state: any) => state.resources.resources);

  console.log('Redux resources:', resources);
  console.log('Redux socialPosts:', socialPosts);

  const [appointments, setAppointments] = useState([]);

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

  const [editingResource, setEditingResource] = useState(null);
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

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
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
    dispatch(fetchResources());
    dispatch(fetchSocialPosts());
  }, [isAuthenticated, isLoading, toast, dispatch]);

  const handleCreatePost = () => {
    if (!newPost.platform || !newPost.content) {
      toast({
        title: "Error",
        description: "Platform and content are required",
        variant: "destructive"
      });
      return;
    }

    dispatch(addSocialPost({
      platform: newPost.platform,
      content: newPost.content,
      imageUrl: newPost.imageUrl,
      scheduledFor: newPost.scheduledFor
    })).then(() => {
      dispatch(fetchSocialPosts());
      setNewPost({ platform: "", content: "", imageUrl: "", scheduledFor: "" });
      toast({
        title: "Success",
        description: "Social media post created successfully"
      });
    });
  };

  const handlePublishPost = (postId: number) => {
    // TODO: Implement backend update for publish, then re-fetch
    toast({
      title: "Success",
      description: "Post published successfully"
    });
    dispatch(fetchSocialPosts());
  };

  const handleConfirmAppointment = (appointmentId: number) => {
    setAppointments(appts => 
      appts.map(appt => 
        appt.id === appointmentId 
          ? { ...appt, status: "confirmed" }
          : appt
      )
    );
    
    toast({
      title: "Success",
      description: "Appointment confirmed"
    });
  };

  const handleCancelAppointment = (appointmentId: number) => {
    setAppointments(appts => 
      appts.map(appt => 
        appt.id === appointmentId 
          ? { ...appt, status: "cancelled" }
          : appt
      )
    );
    
    toast({
      title: "Success",
      description: "Appointment cancelled"
    });
  };

  const handleCreateResource = () => {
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
      description: newResource.description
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
      toast({
        title: "Success",
        description: "Resource created successfully"
      });
    });
  };

  const handlePublishResource = (resourceId: number) => {
    // TODO: Implement backend update for publish, then re-fetch
    toast({
      title: "Success",
      description: "Resource published successfully"
    });
    dispatch(fetchResources());
  };

  const handleUnpublishResource = (resourceId: number) => {
    // TODO: Implement backend update for unpublish, then re-fetch
    toast({
      title: "Success",
      description: "Resource unpublished successfully"
    });
    dispatch(fetchResources());
  };

  const handleDeleteResource = (resourceId: number) => {
    // TODO: Implement backend delete, then re-fetch
    toast({
      title: "Success",
      description: "Resource deleted successfully"
    });
    dispatch(fetchResources());
  };

  const handleDownloadResource = (resourceId: number) => {
    const updatedResources = resources.map((resource: any) =>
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

  const handleEditResource = (resource: any) => {
    setEditingResource(resource.id);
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

  const handleUpdateResource = () => {
    if (!editResource.title || !editResource.description || !editResource.type || !editResource.category || !editResource.author) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive"
      });
      return;
    }

    const updatedResources = resources.map((resource: any) =>
      resource.id === editResource.id
        ? {
            ...resource,
            title: editResource.title,
            description: editResource.description,
            type: editResource.type,
            category: editResource.category,
            author: editResource.author,
            readTime: editResource.readTime || "5 min read",
            fileUrl: editResource.fileUrl
          }
        : resource
    );
    dispatch(setResources(updatedResources));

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
      title: "Success",
      description: "Resource updated successfully"
    });
  };

  const handleCancelEdit = () => {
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

  const handleLogout = () => {
    localStorage.removeItem("demoUser");
    window.location.href = "/login";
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
                  <div className="text-2xl font-bold text-gray-900">{resources.length}</div>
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
              <Dialog>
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
                          onChange={(e) => setNewResource({...newResource, title: e.target.value})}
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
              {resources.map((resource: any) => (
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
              <Dialog>
                <DialogTrigger asChild>
                  <Button className="tech-gradient text-white">
                    <Plus className="w-4 h-4 mr-2" />
                    Create Post
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-md">
                  <DialogHeader>
                    <DialogTitle>Create Social Media Post</DialogTitle>
                    <DialogDescription>
                      Create and schedule content for your social media platforms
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
                    <Button 
                      onClick={handleCreatePost}
                      className="w-full tech-gradient text-white"
                    >
                      Create Post
                    </Button>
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

            <div className="grid gap-4">
              {appointments.map((appointment) => (
                <Card key={appointment.id} className="bg-white/60 backdrop-blur-sm border-0 shadow-lg">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <User className="w-4 h-4 text-blue-600" />
                          <span className="font-medium">{appointment.clientName}</span>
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
                            {appointment.clientEmail}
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
                          <p className="text-sm font-medium text-gray-700">Type: {appointment.appointmentType}</p>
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
                              onClick={() => handleConfirmAppointment(appointment.id)}
                              className="tech-gradient text-white"
                            >
                              <CheckCircle className="w-4 h-4" />
                            </Button>
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => handleCancelAppointment(appointment.id)}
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
            <Card className="bg-white/60 backdrop-blur-sm border-0 shadow-lg">
              <CardContent className="p-6">
                <div className="space-y-4">
                  <div>
                    <h3 className="text-lg font-semibold mb-2">Notification Settings</h3>
                    <p className="text-gray-600">Configure how you receive system notifications</p>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold mb-2">Social Media Integration</h3>
                    <p className="text-gray-600">Manage connected social media accounts</p>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold mb-2">Security Settings</h3>
                    <p className="text-gray-600">Configure authentication and access controls</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}