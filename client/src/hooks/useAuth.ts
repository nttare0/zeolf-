import { useState, useEffect } from 'react';

type User = {
  role: string;
  [key: string]: any;
} | null;

export function useAuth() {
  // Use server-side session instead of localStorage
  const [user, setUser] = useState<User>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check current session with server
    fetch('/api/auth/check', {
      credentials: 'include',
    })
      .then(res => res.json())
      .then(data => {
        if (data.user) {
          setUser(data.user);
        }
        setIsLoading(false);
      })
      .catch(() => {
        setUser(null);
        setIsLoading(false);
      });
  }, []);

  const isAuthenticated = !!user && user.role === "admin";
  
  return {
    user,
    isLoading,
    isAuthenticated,
    isAdmin: isAuthenticated,
  };
}
