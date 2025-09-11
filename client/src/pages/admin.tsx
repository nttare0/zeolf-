import { useEffect, useState } from "react";
import ResourceManagement from "@/components/ResourceManagement";
import AppointmentManagement from "@/components/AppointmentManagement";
import AdminActionLog from "@/components/AdminActionLog";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch } from "@/store";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LogOut } from "lucide-react";

export default function Admin() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();
  const [selectedTab, setSelectedTab] = useState("overview");
  const dispatch: AppDispatch = useDispatch();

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
  const resources = useSelector((state: any) => state.resources.resources);
  const socialPosts = useSelector((state: any) => state.socialPosts.posts);

  useEffect(() => {
    if (isAuthenticated) {
      import("@/slices/resourcesSlice").then(({ fetchResources }) => {
        dispatch(fetchResources());
      });
      import("@/slices/socialPostsSlice").then(({ fetchSocialPosts }) => {
        dispatch(fetchSocialPosts());
      });
    }
  }, [isAuthenticated, dispatch]);

  const { data: appointments = [], isLoading: appointmentsLoading, error: appointmentsError } = useQuery({
    queryKey: ["/api/appointments"],
    queryFn: async () => {
      try {
        const res = await fetch("/api/appointments", {
          headers: {
            'Accept': 'application/json',
          },
          credentials: "include",
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.message || "Failed to fetch appointments");
        }
        return data;
      } catch (error) {
        throw error;
      }
    },
    enabled: isAuthenticated,
  });

  const handleLogout = () => {
    localStorage.removeItem("demoUser");
    window.location.href = "/login";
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
          <Button
            onClick={handleLogout}
            variant="destructive"
            className="flex items-center gap-2"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </Button>
        </div>

        <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-6 rounded-lg bg-gray-100 p-1">
            <TabsTrigger value="overview">Dashboard</TabsTrigger>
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
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-gray-900">0</div>
                  <p className="text-xs text-gray-500 mt-1">Webinars & workshops</p>
                </CardContent>
              </Card>
            </div>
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

          {/* Activity Tab */}
          <TabsContent value="activity">
            <Card className="bg-white/60 backdrop-blur-sm border-0 shadow-lg">
              <CardHeader>
                <CardTitle>System Activity</CardTitle>
                <CardDescription>
                  Track all administrative activities and system changes
                </CardDescription>
              </CardHeader>
              <CardContent>
                <AdminActionLog />
              </CardContent>
            </Card>
          </TabsContent>

          {/* Events Tab */}
          <TabsContent value="events">
            <p className="text-gray-600">Event management interface (existing functionality)</p>
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900">System Settings</h2>
            </div>
            
            {/* Import HeroImageManagement component */}
            {(() => {
              const HeroImageManagement = require("@/components/HeroImageManagement").HeroImageManagement;
              return <HeroImageManagement />;
            })()}
            
            <Card className="bg-white/60 backdrop-blur-sm border-0 shadow-lg mt-6">
              <CardContent className="p-6">
                <p className="text-gray-600">Additional system configuration and settings management</p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
