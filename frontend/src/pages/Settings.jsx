import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "@/lib/api";
import AdminLayout from "@/components/AdminLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";

export default function Settings() {
  const [wageSettings, setWageSettings] = useState({ daily_wage_per_worker: 900, divisor_hours: 10 });
  const [systemSettings, setSystemSettings] = useState({
    company_email: "",
    smtp_host: "smtp.gmail.com",
    smtp_port: 587,
    smtp_username: "",
    smtp_password: "",
    company_name: "MGM Traders"
  });
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/admin/login");
      return;
    }
    fetchSettings();
  }, [navigate]);

  const fetchSettings = async () => {
    try {
      const [wageRes, systemRes] = await Promise.all([
        api.get("/settings/wage"),
        api.get("/settings/system"),
      ]);
      setWageSettings(wageRes.data);
      setSystemSettings(systemRes.data);
    } catch (error) {
      toast.error("Error fetching settings");
    }
  };

  const handleWageSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.put("/settings/wage", wageSettings);
      toast.success("Wage settings updated");
    } catch (error) {
      toast.error("Error updating wage settings");
    }
  };

  const handleSystemSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.put("/settings/system", systemSettings);
      toast.success("System settings updated");
    } catch (error) {
      toast.error("Error updating system settings");
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6" data-testid="settings-page">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold text-slate-900 tracking-tight" style={{ fontFamily: 'Chivo, sans-serif' }}>Settings</h1>
          <p className="text-slate-500 mt-1">Configure system and wage settings</p>
        </div>

        <Tabs defaultValue="wage" className="w-full">
          <TabsList className="bg-slate-100">
            <TabsTrigger value="wage" data-testid="wage-settings-tab">Wage Settings</TabsTrigger>
            <TabsTrigger value="system" data-testid="system-settings-tab">System Settings</TabsTrigger>
          </TabsList>

          <TabsContent value="wage">
            <Card className="bg-white border border-slate-200 rounded-lg shadow-sm">
              <CardHeader>
                <CardTitle className="text-xl font-bold text-slate-900" style={{ fontFamily: 'Chivo, sans-serif' }}>Wage Configuration</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleWageSubmit} className="space-y-4" data-testid="wage-form">
                  <div>
                    <Label className="text-sm font-semibold text-slate-700 uppercase tracking-wider">Daily Wage per Worker (₹) *</Label>
                    <Input
                      type="number"
                      step="0.01"
                      value={wageSettings.daily_wage_per_worker}
                      onChange={(e) => setWageSettings({ ...wageSettings, daily_wage_per_worker: parseFloat(e.target.value) || 0 })}
                      required
                      className="h-12 mt-2 bg-white border-slate-200 focus:border-slate-900 focus:ring-0 rounded-md"
                      data-testid="daily-wage-input"
                    />
                    <p className="text-xs text-slate-500 mt-1">Base daily wage for calculating worker cost</p>
                  </div>
                  <div>
                    <Label className="text-sm font-semibold text-slate-700 uppercase tracking-wider">Divisor Hours *</Label>
                    <Input
                      type="number"
                      value={wageSettings.divisor_hours}
                      onChange={(e) => setWageSettings({ ...wageSettings, divisor_hours: parseInt(e.target.value) || 10 })}
                      required
                      className="h-12 mt-2 bg-white border-slate-200 focus:border-slate-900 focus:ring-0 rounded-md"
                      data-testid="divisor-hours-input"
                    />
                    <p className="text-xs text-slate-500 mt-1">Hours used to divide daily wage (typically 10)</p>
                  </div>
                  <Button type="submit" className="h-12 px-6 font-medium bg-slate-900 text-white hover:bg-slate-800 shadow-md rounded-md" data-testid="save-wage-button">
                    Save Wage Settings
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="system">
            <Card className="bg-white border border-slate-200 rounded-lg shadow-sm">
              <CardHeader>
                <CardTitle className="text-xl font-bold text-slate-900" style={{ fontFamily: 'Chivo, sans-serif' }}>System Configuration</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSystemSubmit} className="space-y-4" data-testid="system-form">
                  <div>
                    <Label className="text-sm font-semibold text-slate-700 uppercase tracking-wider">Company Name *</Label>
                    <Input
                      value={systemSettings.company_name}
                      onChange={(e) => setSystemSettings({ ...systemSettings, company_name: e.target.value })}
                      required
                      className="h-12 mt-2 bg-white border-slate-200 focus:border-slate-900 focus:ring-0 rounded-md"
                      data-testid="company-name-input"
                    />
                  </div>
                  <div>
                    <Label className="text-sm font-semibold text-slate-700 uppercase tracking-wider">Company Email *</Label>
                    <Input
                      type="email"
                      value={systemSettings.company_email}
                      onChange={(e) => setSystemSettings({ ...systemSettings, company_email: e.target.value })}
                      required
                      className="h-12 mt-2 bg-white border-slate-200 focus:border-slate-900 focus:ring-0 rounded-md"
                      data-testid="company-email-input"
                    />
                    <p className="text-xs text-slate-500 mt-1">Email where reports will be sent</p>
                  </div>
                  <div className="border-t border-slate-200 pt-4 mt-6">
                    <h3 className="text-lg font-bold text-slate-900 mb-4" style={{ fontFamily: 'Chivo, sans-serif' }}>SMTP Configuration</h3>
                  </div>
                  <div>
                    <Label className="text-sm font-semibold text-slate-700 uppercase tracking-wider">SMTP Host *</Label>
                    <Input
                      value={systemSettings.smtp_host}
                      onChange={(e) => setSystemSettings({ ...systemSettings, smtp_host: e.target.value })}
                      required
                      className="h-12 mt-2 bg-white border-slate-200 focus:border-slate-900 focus:ring-0 rounded-md"
                      data-testid="smtp-host-input"
                    />
                  </div>
                  <div>
                    <Label className="text-sm font-semibold text-slate-700 uppercase tracking-wider">SMTP Port *</Label>
                    <Input
                      type="number"
                      value={systemSettings.smtp_port}
                      onChange={(e) => setSystemSettings({ ...systemSettings, smtp_port: parseInt(e.target.value) || 587 })}
                      required
                      className="h-12 mt-2 bg-white border-slate-200 focus:border-slate-900 focus:ring-0 rounded-md"
                      data-testid="smtp-port-input"
                    />
                  </div>
                  <div>
                    <Label className="text-sm font-semibold text-slate-700 uppercase tracking-wider">SMTP Username *</Label>
                    <Input
                      value={systemSettings.smtp_username}
                      onChange={(e) => setSystemSettings({ ...systemSettings, smtp_username: e.target.value })}
                      required
                      className="h-12 mt-2 bg-white border-slate-200 focus:border-slate-900 focus:ring-0 rounded-md"
                      data-testid="smtp-username-input"
                    />
                  </div>
                  <div>
                    <Label className="text-sm font-semibold text-slate-700 uppercase tracking-wider">SMTP Password *</Label>
                    <Input
                      type="password"
                      value={systemSettings.smtp_password}
                      onChange={(e) => setSystemSettings({ ...systemSettings, smtp_password: e.target.value })}
                      required
                      className="h-12 mt-2 bg-white border-slate-200 focus:border-slate-900 focus:ring-0 rounded-md"
                      data-testid="smtp-password-input"
                    />
                    <p className="text-xs text-slate-500 mt-1">Gmail App Password (16 characters)</p>
                  </div>
                  <Button type="submit" className="h-12 px-6 font-medium bg-slate-900 text-white hover:bg-slate-800 shadow-md rounded-md" data-testid="save-system-button">
                    Save System Settings
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </AdminLayout>
  );
}