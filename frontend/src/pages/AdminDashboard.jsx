import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "@/lib/api";
import AdminLayout from "@/components/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, DollarSign, Clock, Truck } from "lucide-react";

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/admin/login");
      return;
    }
    fetchDashboardStats();
  }, [navigate]);

  const fetchDashboardStats = async () => {
    try {
      const response = await api.get("/reports/dashboard");
      setStats(response.data);
    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-64">
          <p className="text-slate-500">Loading...</p>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6" data-testid="admin-dashboard">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold text-slate-900 tracking-tight" style={{ fontFamily: 'Chivo, sans-serif' }}>Dashboard</h1>
          <p className="text-slate-500 mt-1">Overview of your waste purchase operations</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="bg-white border border-slate-200 rounded-lg shadow-sm hover:shadow-md transition-shadow" data-testid="today-purchases-card">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Today Purchases</CardTitle>
              <TrendingUp className="h-5 w-5 text-slate-400" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-slate-900" style={{ fontFamily: 'Chivo, sans-serif' }}>{stats?.today_purchases_count || 0}</div>
              <p className="text-xs text-slate-500 mt-1">Entries today</p>
            </CardContent>
          </Card>

          <Card className="bg-white border border-slate-200 rounded-lg shadow-sm hover:shadow-md transition-shadow" data-testid="today-cost-card">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Today Cost</CardTitle>
              <DollarSign className="h-5 w-5 text-slate-400" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-slate-900" style={{ fontFamily: 'Chivo, sans-serif' }}>₹{stats?.today_purchase_cost?.toLocaleString() || 0}</div>
              <p className="text-xs text-slate-500 mt-1">Total expenditure</p>
            </CardContent>
          </Card>

          <Card className="bg-white border border-slate-200 rounded-lg shadow-sm hover:shadow-md transition-shadow" data-testid="monthly-cost-card">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Monthly Cost</CardTitle>
              <DollarSign className="h-5 w-5 text-slate-400" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-slate-900" style={{ fontFamily: 'Chivo, sans-serif' }}>₹{stats?.monthly_purchase_cost?.toLocaleString() || 0}</div>
              <p className="text-xs text-slate-500 mt-1">This month</p>
            </CardContent>
          </Card>

          <Card className="bg-white border border-slate-200 rounded-lg shadow-sm hover:shadow-md transition-shadow" data-testid="total-km-card">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Total KM</CardTitle>
              <Truck className="h-5 w-5 text-slate-400" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-slate-900" style={{ fontFamily: 'Chivo, sans-serif' }}>{stats?.total_km_travelled?.toLocaleString() || 0}</div>
              <p className="text-xs text-slate-500 mt-1">{stats?.total_worker_hours?.toLocaleString() || 0} worker hours</p>
            </CardContent>
          </Card>
        </div>

        <Card className="bg-white border border-slate-200 rounded-lg shadow-sm">
          <CardHeader>
            <CardTitle className="text-xl font-bold text-slate-900" style={{ fontFamily: 'Chivo, sans-serif' }}>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <button
              onClick={() => navigate("/admin/reports")}
              className="p-4 border-2 border-slate-200 rounded-md hover:bg-slate-50 transition-colors text-left"
              data-testid="view-reports-button"
            >
              <p className="font-semibold text-slate-900">View Reports</p>
              <p className="text-xs text-slate-500 mt-1">All purchases</p>
            </button>
            <button
              onClick={() => navigate("/admin/parties")}
              className="p-4 border-2 border-slate-200 rounded-md hover:bg-slate-50 transition-colors text-left"
              data-testid="manage-parties-button"
            >
              <p className="font-semibold text-slate-900">Manage Parties</p>
              <p className="text-xs text-slate-500 mt-1">Add/Edit</p>
            </button>
            <button
              onClick={() => navigate("/admin/vehicles")}
              className="p-4 border-2 border-slate-200 rounded-md hover:bg-slate-50 transition-colors text-left"
              data-testid="manage-vehicles-button"
            >
              <p className="font-semibold text-slate-900">Manage Vehicles</p>
              <p className="text-xs text-slate-500 mt-1">Add/Edit</p>
            </button>
            <button
              onClick={() => navigate("/admin/settings")}
              className="p-4 border-2 border-slate-200 rounded-md hover:bg-slate-50 transition-colors text-left"
              data-testid="settings-button"
            >
              <p className="font-semibold text-slate-900">Settings</p>
              <p className="text-xs text-slate-500 mt-1">Configure</p>
            </button>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}