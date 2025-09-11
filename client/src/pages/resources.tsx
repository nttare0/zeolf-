import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Link } from "wouter";
import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useDispatch, useSelector } from "react-redux";
import { fetchSocialPosts } from "@/slices/socialPostsSlice";
import { RootState } from "@/store";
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
  Clock,
  MessageSquare,
  Instagram,
  Twitter,
  Facebook,
  Linkedin,
  Youtube,
  Globe
} from "lucide-react";

const ResourcesPage = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const dispatch = useDispatch();
  
  // Get social posts from Redux store
  const socialPosts = useSelector((state: RootState) => state.socialPosts.posts);
  const socialPostsLoading = useSelector((state: RootState) => state.socialPosts.loading);
  
  // Fetch social posts on component mount
  useEffect(() => {
    dispatch(fetchSocialPosts());
  }, [dispatch]);

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading: resourcesLoading
  } = useInfiniteQuery({
    queryKey: ['resources', searchQuery],
    queryFn: async ({ pageParam }) => {
      const result = await apiRequest("GET", `/api/resources?page=${pageParam}&search=${searchQuery}`);
      console.log('Resources API response:', result);
      // The API now returns an array directly, so we need to wrap it in an object with pagination info
      return {
        resources: result,
        hasMore: result.length === 10, // If we got a full page, assume there's more
        nextPage: result.length === 10 ? (pageParam || 0) + 1 : undefined
      };
    },
    initialPageParam: 0,
    getNextPageParam: (lastPage: any) => 
      lastPage.hasMore ? lastPage.nextPage : undefined,
    staleTime: 1000 * 60 * 5, // Cache for 5 minutes
  });

  // Download tracking
  const downloadMutation = useMutation({
    mutationFn: (resourceId: number) => apiRequest("POST", `/api/resources/${resourceId}/download`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["resources"] });
      toast({ title: "Download tracked successfully" });
    },
    onError: () => {
      toast({ title: "Download tracking failed", variant: "destructive" });
    }
  });

  // Resource creation mutation
  const createResourceMutation = useMutation({
    mutationFn: (resource: { title: string; description: string }) => 
      apiRequest("POST", "/api/resources", resource),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["resources"] });
      toast({ title: "Resource created successfully" });
    },
    onError: () => {
      toast({ title: "Failed to create resource", variant: "destructive" });
    }
  });

  // Resource creation state
  const [newResource, setNewResource] = useState({ title: "", description: "" });
  const [creating, setCreating] = useState(false);
  
  const handleCreateResource = (e: React.FormEvent) => {
    e.preventDefault();
    createResourceMutation.mutate(newResource);
  };

  // Flatten paginated resources data
  const resources = data?.pages?.flatMap((page: any) => {
    console.log('Processing page data:', page);
    // Handle both array and object with resources property formats
    if (Array.isArray(page)) {
      return page;
    } else if (page && page.resources) {
      return page.resources;
    }
    return [];
  }) ?? [];
  
  console.log('Flattened resources:', resources);

  // Filter resources based on search
  const filteredResources = resources.filter((resource: any) =>
    resource.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    resource.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    resource.category?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    resource.author?.toLowerCase().includes(searchQuery.toLowerCase())
  );
  
  // Filter social posts based on search
  const filteredPosts = socialPosts.filter((post: any) =>
    post.content?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    post.platform?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (post.status === "published") // Only show published posts
  );
  
  // Combined loading state
  const isLoading = resourcesLoading || socialPostsLoading;

  // Enhanced function to count resources by type and get download counts
  const getResourceStats = (type: string) => {
    const typeResources = resources.filter((r: any) => r.type === type);
    return {
      count: typeResources.length,
      downloads: typeResources.reduce((sum, r) => sum + (r.downloads || 0), 0),
      published: typeResources.filter((r: any) => r.status === 'published').length
    };
  };

  const resourceCategories = [
    {
      icon: FileText,
      title: "Research Papers",
      type: "research_paper",
      description: "Peer-reviewed publications and technical reports"
    },
    {
      icon: Video,
      title: "Webinars",
      type: "webinar",
      description: "Expert insights and technology deep-dives"
    },
    {
      icon: BookOpen,
      title: "Case Studies",
      type: "case_study",
      description: "Real-world implementation success stories"
    },
    {
      icon: TrendingUp,
      title: "Industry Reports",
      type: "industry_report",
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
                placeholder="Search resources, posts, topics, or authors..." 
                className="pl-12 pr-4 py-4 text-lg bg-white/90 backdrop-blur-sm border-0"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="text-white text-sm mt-2">
              Showing {filteredResources.length} resources and {filteredPosts.length} posts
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
              const stats = getResourceStats(category.type);
              return (
                <Card key={index} className="text-center border-0 shadow-lg hover:shadow-xl transition-shadow cursor-pointer">
                  <CardContent className="p-8">
                    <div className="w-16 h-16 tech-gradient rounded-xl flex items-center justify-center mx-auto mb-4">
                      <IconComponent className="w-8 h-8 text-white" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-800 mb-2">{category.title}</h3>
                    <div className="text-center mb-4">
                      <div className="text-3xl font-bold text-emerald-600">{stats.published}</div>
                      <div className="text-xs text-slate-500">Published</div>
                    </div>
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
            {isLoading ? (
              <div className="text-center py-8">Loading resources...</div>
            ) : filteredResources.length > 0 ? (
              filteredResources.slice(0, 3).map((resource: any, index: number) => (
                <Card key={`resource-${index}`} className="border-0 shadow-lg hover:shadow-xl transition-shadow overflow-hidden">
                  <CardContent className="p-0">
                    <div className="grid lg:grid-cols-4 gap-0">
                      <div className="bg-gradient-to-br from-slate-50 to-blue-50 p-8 flex flex-col justify-center">
                        <div className="space-y-4">
                          <div className="w-12 h-12 rounded-full bg-white shadow-md flex items-center justify-center">
                            {resource.type === "research_paper" && <FileText className="w-6 h-6 text-primary" />}
                            {resource.type === "webinar" && <Video className="w-6 h-6 text-primary" />}
                            {resource.type === "case_study" && <BookOpen className="w-6 h-6 text-primary" />}
                            {resource.type === "industry_report" && <TrendingUp className="w-6 h-6 text-primary" />}
                            {!resource.type && <FileText className="w-6 h-6 text-primary" />}
                          </div>
                          
                          <div className="space-y-3 text-sm text-slate-600">
                            <div className="flex items-center">
                              <Users className="w-4 h-4 mr-2" />
                              {resource.author || "Unknown Author"}
                            </div>
                            <div className="flex items-center">
                              <Calendar className="w-4 h-4 mr-2" />
                              {resource.createdAt ? new Date(resource.createdAt).toLocaleDateString() : ""}
                            </div>
                            {resource.downloads > 0 && (
                              <div className="flex items-center">
                                <Download className="w-4 h-4 mr-2" />
                                {resource.downloads} downloads
                              </div>
                            )}
                          </div>
                          
                          <div>
                            <span className={`inline-block px-3 py-1 text-xs rounded-full ${resource.status === 'published' ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'}`}>
                              {resource.status === 'published' ? 'Published' : 'Draft'}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="lg:col-span-3 p-8">
                        <div className="flex flex-col h-full">
                          <div>
                            <div className="flex items-center gap-2 mb-2">
                              <span className="text-xs font-medium text-primary uppercase tracking-wider">
                                {resource.type?.replace('_', ' ') || 'Resource'}
                              </span>
                              {resource.category && (
                                <span className="text-xs text-slate-500">• {resource.category}</span>
                              )}
                            </div>
                            <h3 className="text-2xl font-bold text-slate-800 mb-3">{resource.title}</h3>
                            <p className="text-slate-600 mb-6">{resource.description}</p>
                          </div>
                          
                          <div className="mt-auto flex justify-end">
                            <Button size="sm" className="gap-2">
                              View Details <ArrowRight className="w-4 h-4" />
                            </Button>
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
            
            {hasNextPage && (
              <div className="text-center mt-8">
                <Button
                  onClick={() => fetchNextPage()}
                  disabled={isFetchingNextPage}
                  variant="outline"
                >
                  {isFetchingNextPage ? "Loading more..." : "Load More"}
                </Button>
              </div>
            )}
          </div>
        </div>
      </section>
      
      {/* Social Posts */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-slate-800 mb-6">Latest Updates</h2>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto">
              Stay informed with our latest news, announcements, and social media posts.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {isLoading ? (
              <div className="text-center py-8 col-span-3">Loading posts...</div>
            ) : filteredPosts.length > 0 ? (
              filteredPosts.slice(0, 6).map((post: any, index: number) => (
                <Card key={`post-${index}`} className="border-0 shadow-lg hover:shadow-xl transition-shadow overflow-hidden flex flex-col h-full">
                  <div className="bg-gradient-to-r from-blue-50 to-indigo-50 px-4 py-3 border-b border-slate-100">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {post.platform?.toLowerCase() === "instagram" && <Instagram className="w-5 h-5 text-pink-600" />}
                        {post.platform?.toLowerCase() === "twitter" && <Twitter className="w-5 h-5 text-blue-400" />}
                        {post.platform?.toLowerCase() === "facebook" && <Facebook className="w-5 h-5 text-blue-600" />}
                        {post.platform?.toLowerCase() === "linkedin" && <Linkedin className="w-5 h-5 text-blue-700" />}
                        {post.platform?.toLowerCase() === "youtube" && <Youtube className="w-5 h-5 text-red-600" />}
                        {(!post.platform || !['instagram', 'twitter', 'facebook', 'linkedin', 'youtube'].includes(post.platform?.toLowerCase())) && 
                          <Globe className="w-5 h-5 text-primary" />}
                        <span className="text-sm font-medium">{post.platform || "Web"}</span>
                      </div>
                      {post.status === "published" && (
                        <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">
                          Published
                        </span>
                      )}
                    </div>
                  </div>
                  
                  <CardContent className="p-6 flex-grow flex flex-col">
                    <div className="flex-grow">
                      <p className="text-slate-700 mb-4 line-clamp-4">{post.content}</p>
                      
                      {post.imageUrl && (
                        <div className="mb-4 rounded-md overflow-hidden">
                          <img 
                            src={post.imageUrl} 
                            alt="Post image" 
                            className="w-full h-48 object-cover"
                          />
                        </div>
                      )}
                    </div>
                    
                    <div className="flex items-center justify-between text-sm text-slate-500 mt-4 pt-4 border-t border-slate-100">
                      <span>{post.createdAt ? new Date(post.createdAt).toLocaleDateString() : ""}</span>
                      {post.scheduledFor && (
                        <div className="flex items-center">
                          <Clock className="w-4 h-4 mr-1" />
                          <span>Scheduled: {new Date(post.scheduledFor).toLocaleDateString()}</span>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <div className="text-center py-8 col-span-3">No posts found matching your search.</div>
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
            {isLoading ? (
              <div className="text-center py-8 col-span-3">Loading events...</div>
            ) : (
              <div className="text-center py-8 col-span-3">No upcoming events.</div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

export default ResourcesPage;
