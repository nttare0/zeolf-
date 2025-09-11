import { QueryClient, QueryFunction } from "@tanstack/react-query";

async function throwIfResNotOk(res: Response) {
  if (!res.ok) {
    const text = (await res.text()) || res.statusText;
    
    // Handle authentication errors specifically
    if (res.status === 401 || res.status === 403) {
      // Redirect to login for auth errors on protected routes
      const currentPath = window.location.pathname;
      const publicRoutes = ['/', '/services', '/industries', '/innovation', '/partners', '/resources', '/contact', '/login'];
      
      if (!publicRoutes.includes(currentPath)) {
        console.error(`Authentication error: ${res.status}`);
        window.location.href = '/login';
      }
    }
    
    throw new Error(`${res.status}: ${text}`);
  }
}

export async function apiRequest(
  method: string,
  url: string,
  data?: unknown | undefined,
  options?: {
    timeout?: number;
    headers?: Record<string, string>;
  }
): Promise<any> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), options?.timeout || 10000); // Default 10s timeout
  
  try {
    const headers: Record<string, string> = {
      ...(data ? { "Content-Type": "application/json" } : {}),
      ...(options?.headers || {})
    };
    
    // Add CSRF protection header if available
    const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
    if (csrfToken) {
      headers['X-CSRF-Token'] = csrfToken;
    }
    
    const res = await fetch(url, {
      method,
      headers,
      body: data ? JSON.stringify(data) : undefined,
      credentials: "include",
      signal: controller.signal
    });

    await throwIfResNotOk(res);
    return await res.json();
  } catch (error) {
    if ((error as Error).name === 'AbortError') {
      throw new Error(`Request timeout: The request to ${url} took too long to complete`);
    }
    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
}

type UnauthorizedBehavior = "returnNull" | "throw" | "redirect";
export const getQueryFn: <T>(options: {
  on401: UnauthorizedBehavior;
  timeout?: number;
}) => QueryFunction<T> =
  ({ on401: unauthorizedBehavior, timeout = 10000 }) =>
  async ({ queryKey }) => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);
    
    try {
      // Add CSRF protection header if available
      const headers: Record<string, string> = {};
      const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
      if (csrfToken) {
        headers['X-CSRF-Token'] = csrfToken;
      }
      
      const res = await fetch(queryKey[0] as string, {
        credentials: "include",
        signal: controller.signal,
        headers
      });

      if (res.status === 401 || res.status === 403) {
        if (unauthorizedBehavior === "returnNull") {
          return null;
        } else if (unauthorizedBehavior === "redirect") {
          const currentPath = window.location.pathname;
          const publicRoutes = ['/', '/services', '/industries', '/innovation', '/partners', '/resources', '/contact', '/login'];
          
          if (!publicRoutes.includes(currentPath)) {
            window.location.href = '/login';
            return null;
          }
        }
        // For "throw" behavior, continue to throwIfResNotOk
      }

      await throwIfResNotOk(res);
      return await res.json();
    } catch (error) {
      if ((error as Error).name === 'AbortError') {
        throw new Error(`Request timeout: The request to ${queryKey[0]} took too long to complete`);
      }
      throw error;
    } finally {
      clearTimeout(timeoutId);
    }
  };

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      queryFn: getQueryFn({ on401: "redirect", timeout: 10000 }),
      refetchInterval: false,
      refetchOnWindowFocus: true, // Enable refetch on window focus for better security
      staleTime: 300000, // 5 minutes instead of Infinity for better data freshness
      retry: (failureCount, error) => {
        // Don't retry auth errors
        if ((error as Error).message.includes('401') || (error as Error).message.includes('403')) {
          return false;
        }
        // Retry network errors up to 3 times
        return failureCount < 3;
      },
      retryDelay: attemptIndex => Math.min(1000 * 2 ** attemptIndex, 30000), // Exponential backoff
    },
    mutations: {
      retry: (failureCount, error) => {
        // Don't retry auth errors
        if ((error as Error).message.includes('401') || (error as Error).message.includes('403')) {
          return false;
        }
        // Retry network errors up to 2 times
        return failureCount < 2;
      },
    },
  },
});
