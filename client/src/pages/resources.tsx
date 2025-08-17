import { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { fetchSocialPosts } from "@/slices/socialPostsSlice";
import { fetchResources, addResource } from "@/slices/resourcesSlice";
import type { AppDispatch } from "@/store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { 
  FileText, 
  Video, 
  Calendar, 
  Download, 
  ArrowRight,
  Search,
  BookOpen,
  TrendingUp,
  Users,
  Award,
  Clock
} from "lucide-react";

const ResourcesPage = () => {
  const dispatch = useDispatch<AppDispatch>();
  const socialPosts = useSelector((state: any) => state.socialPosts.posts);
  const socialPostsLoading = useSelector((state: any) => state.socialPosts.loading);
  const resources = useSelector((state: any) => state.resources.resources);
  const resourcesLoading = useSelector((state: any) => state.resources.loading);

  useEffect(() => {
    dispatch(fetchSocialPosts());
    dispatch(fetchResources());
  }, [dispatch]);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState("");

  // Download tracking
  const downloadMutation = useMutation({
    mutationFn: (resourceId: number) => apiRequest("POST", `/api/resources/${resourceId}/download`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/resources"] });
    },
    onError: () => {
      toast({ title: "Download tracking failed", variant: "destructive" });
    }
  });

  // Event registration tracking
  const registerMutation = useMutation({
    mutationFn: (eventId: number) => apiRequest("POST", `/api/events/${eventId}/register`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/events"] });
      toast({ title: "Registration confirmed!" });
    },
    onError: () => {
      toast({ title: "Registration failed", variant: "destructive" });
    }
  });

  // Newsletter subscription tracking
  const subscribeMutation = useMutation({
    mutationFn: (newsletterId: number) => apiRequest("POST", `/api/newsletters/${newsletterId}/subscribe`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/newsletters"] });
      toast({ title: "Subscription confirmed!" });
    },
    onError: () => {
      toast({ title: "Subscription failed", variant: "destructive" });
    }
  });

  // Resource creation state
  const [newResource, setNewResource] = useState({ title: "", description: "" });
  const [creating, setCreating] = useState(false);
  const handleCreateResource = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      const result = await dispatch(addResource(newResource)).unwrap();
      setNewResource({ title: "", description: "" });
      toast({ title: "Resource created!" });
      console.log("Resource created:", result);
    } catch (error: any) {
      toast({ title: "Failed to create resource", variant: "destructive" });
      console.error("Resource creation error:", error);
    }
    setCreating(false);
  };

  // Filter resources based on search
  const filteredResources = (resources as any[]).filter((resource: any) =>
    resource.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    resource.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    resource.category?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    resource.author?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const resourceCategories = [
    {
      icon: FileText,
      title: "Research Papers",
      count: `${(resources as any[]).filter((r: any) => r.type === "research_paper").length}+`,
      description: "Peer-reviewed publications and technical reports"
    },
    {
      icon: Video,
      title: "Webinars",
      count: `${(resources as any[]).filter((r: any) => r.type === "webinar").length}+`,
      description: "Expert insights and technology deep-dives"
    },
    {
      icon: BookOpen,
      title: "Case Studies",
      count: `${(resources as any[]).filter((r: any) => r.type === "case_study").length}+`,
      description: "Real-world implementation success stories"
    },
    {
      icon: TrendingUp,
      title: "Industry Reports",
      count: `${(resources as any[]).filter((r: any) => r.type === "industry_report").length}+`,
      description: "Market analysis and trend forecasting"
    }
  ];

  return (
    <div className="min-h-screen">

      {/* Hero Section */}
      <section className="gradient-hero py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <BookOpen className="w-16 h-16 text-white mx-auto mb-6" />
          <h1 className="text-4xl sm:text-5xl font-bold text-white mb-6">
            Knowledge Hub
          </h1>
          <p className="text-xl text-blue-100 max-w-3xl mx-auto mb-8">
            Access our comprehensive library of research papers, case studies, industry reports, and expert insights to stay at the forefront of innovation.
          </p>
          
          {/* Search Bar */}
          <div className="max-w-2xl mx-auto mb-8">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
              <Input 
                placeholder="Search resources, topics, or authors..." 
                className="pl-12 pr-4 py-4 text-lg bg-white/90 backdrop-blur-sm border-0"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="bg-white text-primary hover:bg-blue-50">
              Browse All Resources
            </Button>
            <Button size="lg" variant="outline" className="border-white text-white hover:bg-white hover:text-primary">
              Subscribe to Updates
            </Button>
          </div>
        </div>
      </section>

      {/* Resource Categories */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-slate-800 mb-6">Resource Categories</h2>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto">
              Explore our curated collection of research materials, insights, and educational content across various formats and topics.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {resourceCategories.map((category, index) => {
              const IconComponent = category.icon;
              return (
                <Card key={index} className="text-center border-0 shadow-lg hover:shadow-xl transition-shadow cursor-pointer">
                  <CardContent className="p-8">
                    <div className="w-16 h-16 tech-gradient rounded-xl flex items-center justify-center mx-auto mb-4">
                      <IconComponent className="w-8 h-8 text-white" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-800 mb-2">{category.title}</h3>
                    <div className="text-3xl font-bold text-primary mb-2">{category.count}</div>
                    <p className="text-slate-600">{category.description}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Resources */}
      <section className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-slate-800 mb-6">Featured Resources</h2>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto">
              Our most popular and impactful research publications, case studies, and industry analyses.
            </p>
          </div>

          <div className="space-y-8">
            {resourcesLoading ? (
              <div className="text-center py-8">Loading resources...</div>
            ) : resources.length > 0 ? (
              resources.slice(0, 3).map((resource: any, index: number) => (
                <Card key={index} className="border-0 shadow-lg hover:shadow-xl transition-shadow">
                  <CardContent className="p-0">
                    <div className="grid lg:grid-cols-4 gap-0">
                      <div className="bg-gradient-to-br from-slate-50 to-blue-50 p-8 flex flex-col justify-center">
                        <div className="space-y-3 text-sm text-slate-600">
                          <div className="flex items-center">
                            <Users className="w-4 h-4 mr-2" />
                            {resource.title}
                          </div>
                          <div className="flex items-center">
                            <Calendar className="w-4 h-4 mr-2" />
                            {resource.createdAt ? new Date(resource.createdAt).toLocaleDateString() : ""}
                          </div>
                        </div>
                      </div>
                      <div className="lg:col-span-3 p-8">
                        <div className="flex items-start justify-between mb-4">
                          <div>
                            <h3 className="text-2xl font-bold text-slate-800 mb-2">{resource.title}</h3>
                            <p className="text-slate-600 mb-4">{resource.description}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <div className="text-center py-8">No resources found matching your search.</div>
            )}
          </div>
        </div>
      </section>

      {/* Upcoming Events */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-slate-800 mb-6">Upcoming Events</h2>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto">
              Join our webinars, workshops, and conferences to learn from industry experts and connect with innovation leaders.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Combine all posts: events, resources, newsletters, social posts */}
            {resourcesLoading || socialPostsLoading ? (
              <div className="text-center py-8 col-span-3">Loading posts...</div>
            ) : ([
              ...(resources as any[]).map((item: any) => ({ ...item, _postType: "resource" })),
              ...(socialPosts as any[]).map((item: any) => ({ ...item, _postType: "social" })),
            ].length > 0 ? (
              [
                ...(resources as any[]).map((item: any) => ({ ...item, _postType: "resource" })),
                ...(socialPosts as any[]).map((item: any) => ({ ...item, _postType: "social" })),
              ]
                .sort((a, b) => {
                  // Sort by date if available, otherwise by createdAt
                  const dateA = new Date(a.date || a.createdAt || a.scheduledFor || 0).getTime();
                  const dateB = new Date(b.date || b.createdAt || b.scheduledFor || 0).getTime();
                  return dateB - dateA;
                })
                .slice(0, 6)
                .map((post: any, index: number) => (
                  <Card key={index} className="border-0 shadow-lg hover:shadow-xl transition-shadow">
                    <CardHeader>
                      <div className="flex items-center justify-between mb-2">
                        <Badge variant="secondary">{post._postType}</Badge>
                        <div className="text-right text-sm text-slate-500">
                          {post._postType === "event" && (post.registrations + " registered")}
                          {post._postType === "resource" && (post.downloads + " downloads")}
                          {post._postType === "newsletter" && (post.subscribers + " subscribers")}
                          {post._postType === "social" && (post.platform)}
                        </div>
                      </div>
                      <CardTitle className="text-xl font-bold text-slate-800">
                        {post.title || post.content}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3 mb-6">
                        <div className="flex items-center text-slate-600">
                          <Calendar className="w-4 h-4 mr-2" />
                          {post.date ? new Date(post.date).toLocaleDateString() : post.createdAt ? new Date(post.createdAt).toLocaleDateString() : post.scheduledFor ? new Date(post.scheduledFor).toLocaleDateString() : ""}
                        </div>
                        {post._postType === "event" && (
                          <div className="flex items-center text-slate-600">
                            <Clock className="w-4 h-4 mr-2" />
                            {post.time || "TBD"}
                          </div>
                        )}
                        {post._postType === "resource" && (
                          <div className="flex items-center text-slate-600">
                            <Users className="w-4 h-4 mr-2" />
                            {post.author}
                          </div>
                        )}
                        {post._postType === "newsletter" && (
                          <div className="flex items-center text-slate-600">
                            <Users className="w-4 h-4 mr-2" />
                            {post.frequency}
                          </div>
                        )}
                        {post._postType === "social" && post.imageUrl && (
                          <img src={post.imageUrl} alt="social post" className="w-full rounded" />
                        )}
                      </div>
                      {post._postType === "event" && (
                        <Button 
                          onClick={() => registerMutation.mutate(post.id)}
                          className="w-full tech-gradient text-white"
                        >
                          Register Now
                        </Button>
                      )}
                      {post._postType === "resource" && (
                        <Button 
                          onClick={() => downloadMutation.mutate(post.id)}
                          className="w-full tech-gradient text-white"
                        >
                          Download
                        </Button>
                      )}
                      {post._postType === "newsletter" && (
                        <Button 
                          onClick={() => subscribeMutation.mutate(post.id)}
                          className="w-full tech-gradient text-white"
                        >
                          Subscribe
                        </Button>
                      )}
                    </CardContent>
                  </Card>
                ))
            ) : (
              <div className="text-center py-8 col-span-3">No posts found.</div>
            ))}
          </div>
        </div>
      </section>

  {/* Newsletter Subscriptions section removed due to missing state */}

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-slate-800 to-slate-900">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <Award className="w-16 h-16 text-white mx-auto mb-6" />
          <h2 className="text-4xl font-bold text-white mb-6">
            Ready to Transform Your R&D Strategy?
          </h2>
          <p className="text-xl text-slate-300 mb-8">
            Access our complete resource library and connect with our expert team to accelerate your innovation journey.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/contact">
              <Button size="lg" className="bg-white text-slate-800 hover:bg-slate-100">
                Schedule Consultation
              </Button>
            </Link>
            <Button size="lg" variant="outline" className="border-white text-white hover:bg-white hover:text-slate-800">
              Download Resource Guide
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ResourcesPage;
