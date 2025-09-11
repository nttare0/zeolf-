import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

interface AdminAction {
  id: number;
  timestamp: number;
  username: string;
  action: string;
  status: 'success' | 'failure';
  details?: string;
}

export default function AdminActionLog() {
  const [actions, setActions] = useState<AdminAction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();

  const fetchActions = async () => {
    if (!isAuthenticated) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const res = await fetch("/api/admin/actions", {
        headers: {
          'Accept': 'application/json',
        },
        credentials: "include",
      });
      
      if (!res.ok) {
        throw new Error("Failed to fetch admin actions");
      }
      
      const data = await res.json();
      setActions(data);
    } catch (err) {
      console.error("Error fetching admin actions:", err);
      setError("Failed to load admin actions. Please try again.");
      toast({
        title: "Error",
        description: "Failed to load admin actions",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchActions();
    
    // Set up polling for real-time updates
    const interval = setInterval(fetchActions, 10000); // Poll every 10 seconds
    
    return () => clearInterval(interval);
  }, [isAuthenticated]);

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleString();
  };

  const handleRefresh = () => {
    fetchActions();
    toast({
      title: "Refreshed",
      description: "Admin actions log has been updated",
    });
  };

  if (loading && actions.length === 0) {
    return (
      <div className="space-y-4">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="flex flex-col space-y-2 p-4 border rounded-lg">
            <Skeleton className="h-4 w-1/4" />
            <Skeleton className="h-4 w-3/4" />
            <div className="flex justify-between">
              <Skeleton className="h-4 w-1/4" />
              <Skeleton className="h-4 w-1/6" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (error && actions.length === 0) {
    return (
      <div className="p-6 text-center">
        <p className="text-red-500 mb-4">{error}</p>
        <Button onClick={handleRefresh} variant="outline" className="flex items-center gap-2">
          <RefreshCw className="h-4 w-4" />
          Try Again
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-medium">Recent Admin Actions</h3>
        <Button onClick={handleRefresh} size="sm" variant="outline" className="flex items-center gap-2">
          <RefreshCw className="h-4 w-4" />
          Refresh
        </Button>
      </div>
      
      {actions.length === 0 ? (
        <p className="text-gray-500 text-center py-8">No admin actions recorded yet.</p>
      ) : (
        <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2">
          {actions.map((action) => (
            <div key={action.id} className="p-4 border rounded-lg bg-white/80 hover:bg-white transition-colors">
              <div className="flex justify-between items-start mb-2">
                <span className="text-sm font-medium text-gray-900">{action.action}</span>
                <Badge variant={action.status === 'success' ? "success" : "destructive"}>
                  {action.status}
                </Badge>
              </div>
              
              {action.details && (
                <p className="text-sm text-gray-600 mb-2">{action.details}</p>
              )}
              
              <div className="flex justify-between items-center text-xs text-gray-500 mt-2">
                <span>By {action.username}</span>
                <span>{formatDate(action.timestamp)}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}