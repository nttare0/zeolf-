import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";

export default function Login() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [loginAttempts, setLoginAttempts] = useState(0);
  const [, navigate] = useLocation();
  const { toast } = useToast();
  
  // Check if user is already logged in
  useEffect(() => {
    const checkAuth = async () => {
      try {
        console.log('Initial auth check on login page...');
        // Determine the API base URL based on the current environment
        const apiBaseUrl = window.location.hostname === 'localhost' 
          ? 'http://localhost:3000' 
          : window.location.origin;
          
        const res = await fetch(`${apiBaseUrl}/api/auth/check`, { 
          method: "GET",
          credentials: "include",
          headers: {
            "Cache-Control": "no-cache",
            "Pragma": "no-cache",
            "Accept": "application/json"
          },
          mode: "cors"
        });
        const data = await res.json();
        console.log('Auth check response:', data);
        
        if (data.user && data.user.role === "admin") {
          navigate("/admin");
        }
      } catch (err) {
        console.error("Auth check error:", err);
      }
    };
    
    checkAuth();
  }, [navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);
    
    // Check for empty password
    if (!password) {
      setError("Please enter the admin password.");
      setIsLoading(false);
      return;
    }
    
    // Check for too many login attempts
    if (loginAttempts >= 5) {
      setError("Too many failed login attempts. Please try again later.");
      toast({
        title: "Login Blocked",
        description: "Too many failed attempts. Please try again later.",
        variant: "destructive"
      });
      setIsLoading(false);
      return;
    }

    try {
      console.log('Attempting login...');
      // First, attempt to log in
      // Determine the API base URL based on the current environment
      const apiBaseUrl = window.location.hostname === 'localhost' 
        ? 'http://localhost:3000' 
        : window.location.origin;
        
      const loginRes = await fetch(`${apiBaseUrl}/api/login`, {
        method: "POST",        
        headers: { 
          "Content-Type": "application/json",
          "Cache-Control": "no-cache",
          "Pragma": "no-cache",
          "Accept": "application/json"
        },
        body: JSON.stringify({ password }),
        credentials: "include",
        mode: "cors"
      });

      const loginData = await loginRes.json();

      if (!loginRes.ok) {
        setLoginAttempts(prev => prev + 1);
        setError(loginData.message || "Login failed. Please try again.");
        setIsLoading(false);
        console.error("Login failed:", loginData);
        return;
      }

      console.log('Login successful, verifying session...');
      // After successful login, verify the session
      const checkRes = await fetch(`${apiBaseUrl}/api/auth/check`, {
        method: "GET",
        credentials: "include",
        headers: {
          "Cache-Control": "no-cache",
          "Pragma": "no-cache",
          "Accept": "application/json"
        },
        mode: "cors"
      });
      
      const checkData = await checkRes.json();
      
      if (!checkData.user || checkData.user.role !== "admin") {
        setLoginAttempts(prev => prev + 1);
        setError("Session verification failed. Please try again.");
        setIsLoading(false);
        return;
      }

      // Reset login attempts on success
      setLoginAttempts(0);
      
      // Show success toast
      toast({
        title: "Login Successful",
        description: "You have been logged in as admin",
        variant: "default"
      });
      
      // Navigate to admin page
      navigate("/admin");
    } catch (err) {
      console.error("Login error:", err);
      setError("Login failed. Please try again.");
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100">
      <form onSubmit={handleSubmit} className="bg-white p-8 rounded shadow-md w-full max-w-sm">
        <h2 className="text-2xl font-bold mb-6 text-center">Admin Login</h2>
        {error && <div className="mb-4 text-red-500 text-sm">{error}</div>}
        <div className="mb-6">
          <label className="block mb-1 text-slate-700">Enter admin password</label>
          <input
            type="password"
            className="w-full px-3 py-2 border rounded focus:outline-none focus:ring focus:border-blue-300"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
            placeholder="Admin password"
          />
        </div>
        <button
          type="submit"
          className="w-full bg-slate-800 text-white py-2 rounded hover:bg-slate-700 transition-colors"
        >
          Login
        </button>
      </form>
    </div>
  );
}
