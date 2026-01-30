import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { API } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await axios.post(`${API}/auth/login`, {
        email,
        password,
      });

      localStorage.setItem("token", response.data.token);
      localStorage.setItem("email", response.data.email);
      toast.success("Login successful");
      navigate("/admin/dashboard");
    } catch (error) {
      toast.error("Invalid credentials");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center" style={{ backgroundImage: `url('https://images.unsplash.com/photo-1737276745810-ce753d468a34?q=80&w=2000&auto=format&fit=crop')`, backgroundSize: 'cover', backgroundPosition: 'center' }}>
      <div className="absolute inset-0 bg-slate-900/60"></div>
      <div className="relative bg-white p-8 rounded-lg shadow-lg max-w-md w-full mx-4" data-testid="admin-login-form">
        <h1 className="text-3xl font-bold text-slate-900 mb-2 text-center" style={{ fontFamily: 'Chivo, sans-serif' }}>MGM Traders</h1>
        <p className="text-slate-500 mb-6 text-center text-sm uppercase tracking-wider">Admin Login</p>
        
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <Label htmlFor="email" className="text-sm font-semibold text-slate-700 uppercase tracking-wider">Email</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="h-12 mt-2 bg-white border-slate-200 focus:border-slate-900 focus:ring-0 transition-colors rounded-md"
              data-testid="login-email-input"
            />
          </div>
          
          <div>
            <Label htmlFor="password" className="text-sm font-semibold text-slate-700 uppercase tracking-wider">Password</Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="h-12 mt-2 bg-white border-slate-200 focus:border-slate-900 focus:ring-0 transition-colors rounded-md"
              data-testid="login-password-input"
            />
          </div>
          
          <Button
            type="submit"
            disabled={loading}
            className="w-full h-12 px-6 font-medium bg-slate-900 text-white hover:bg-slate-800 shadow-md transition-all active:scale-95 rounded-md"
            data-testid="login-submit-button"
          >
            {loading ? "Logging in..." : "Login"}
          </Button>
        </form>
      </div>
    </div>
  );
}