import { useState, useEffect, useCallback } from 'react';

type User = {
  role: string;
  [key: string]: any;
} | null;

// List of public routes that don't require authentication
const publicRoutes = ['/', '/services', '/industries', '/innovation', '/partners', '/resources', '/contact', '/login'];

export function useAuth() {
  const [user, setUser] = useState<User>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [lastChecked, setLastChecked] = useState<number>(0);

  const redirectToLogin = useCallback((currentPath: string) => {
    if (!publicRoutes.includes(currentPath)) {
      console.log("Redirecting to login from protected route");
      window.location.href = '/login';
    }
  }, [publicRoutes]);

  const checkAuth = useCallback(async (force = false) => {
    // Throttle checks to prevent excessive API calls
    const now = Date.now();
    if (!force && now - lastChecked < 30000) { // Don't check more than once every 30 seconds
      return;
    }
    
    // Use functional update to avoid dependency on lastChecked
    setLastChecked(() => now);
    
    try {
      console.log('Checking authentication status...');
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15000); // 15 second timeout
      
      // Add retry logic for fetch
      let retries = 3;
      let res = null;
      
      while (retries > 0) {
        try {
          console.log('Attempting auth check, retries left:', retries);
          // Determine the API base URL based on the current environment
          const apiBaseUrl = window.location.hostname === 'localhost' 
            ? 'http://localhost:3000' 
            : window.location.origin;
          
          res = await fetch(`${apiBaseUrl}/api/auth/check`, {
            method: 'GET',
            credentials: 'include', // Use include for cross-origin requests
            signal: controller.signal,
            headers: {
              'Cache-Control': 'no-cache',
              'Pragma': 'no-cache',
              'Accept': 'application/json'
            },
            mode: 'cors'
          });
          break; // Success, exit the retry loop
        } catch (fetchError) {
          retries--;
          if (retries === 0) throw fetchError; // Rethrow if all retries failed
          console.log(`Fetch attempt failed, retrying... (${retries} attempts left)`);
          await new Promise(r => setTimeout(r, 1000)); // Wait 1 second before retry
        }
      }
      
      clearTimeout(timeoutId);
      console.log('Auth check response:', res.status, res.statusText);
      
      if (!res.ok) {
        console.error('Auth check failed with status:', res.status);
        // Clear any stale state
        setUser(null);
        
        // Only redirect to login if trying to access a protected route
        const currentPath = window.location.pathname;
        redirectToLogin(currentPath);
        return;
      }

      const data = await res.json();
      console.log('Auth check data:', data);
      if (data.user && data.user.role === "admin") {
        console.log('User authenticated as admin');
        setUser(data.user);
      } else {
        console.log('User not authenticated or not admin');
        // No valid user in session
        setUser(null);
        
        // Only redirect to login if trying to access a protected route
        const currentPath = window.location.pathname;
        redirectToLogin(currentPath);
      }
    } catch (error) {
      if ((error as Error).name === 'AbortError') {
        console.warn('Auth check timed out');
      } else {
        console.error('Auth check failed:', error);
      }
      
      setUser(null);
      
      // Only redirect to login if trying to access a protected route
      const currentPath = window.location.pathname;
      redirectToLogin(currentPath);
    } finally {
      setIsLoading(false);
    }
  }, [redirectToLogin]); // Using functional update for lastChecked to avoid dependency

  useEffect(() => {
    // Force initial check on mount only
    const initialCheck = async () => {
      await checkAuth(true);
    };
    initialCheck();

    // Set up periodic session check
    const interval = setInterval(() => checkAuth(), 60000); // Check every minute
    
    // Add event listener for visibility changes to check auth when tab becomes visible
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        // Use a small delay to prevent potential race conditions
        setTimeout(() => checkAuth(), 100);
      }
    };
    
    document.addEventListener('visibilitychange', handleVisibilityChange);
    
    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []); // Remove checkAuth from dependency array to prevent infinite re-renders

  const isAuthenticated = !!user && user.role === "admin";
  
  return {
    user,
    isLoading,
    isAuthenticated,
    isAdmin: isAuthenticated,
    checkAuth, // Export the checkAuth function for manual auth checks
    logout: async () => {
      try {
        // Determine the API base URL based on the current environment
        const apiBaseUrl = window.location.hostname === 'localhost' 
          ? 'http://localhost:3000' 
          : window.location.origin;
          
        await fetch(`${apiBaseUrl}/api/logout`, {
          method: 'POST',
          credentials: 'include'
        });
      } catch (error) {
        console.error('Logout error:', error);
      } finally {
        setUser(null);
        window.location.href = '/login';
      }
    }
  };
}
