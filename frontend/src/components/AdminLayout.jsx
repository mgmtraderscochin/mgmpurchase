import { useNavigate } from "react-router-dom";
import { LayoutDashboard, Users, Package, DollarSign, Truck, UserCircle, Settings as SettingsIcon, FileText, LogOut } from "lucide-react";

export default function AdminLayout({ children }) {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("email");
    navigate("/admin/login");
  };

  const navItems = [
    { icon: LayoutDashboard, label: "Dashboard", path: "/admin/dashboard" },
    { icon: Users, label: "Parties", path: "/admin/parties" },
    { icon: Package, label: "Items", path: "/admin/items" },
    { icon: DollarSign, label: "Party Rates", path: "/admin/party-rates" },
    { icon: Truck, label: "Vehicles", path: "/admin/vehicles" },
    { icon: UserCircle, label: "Drivers", path: "/admin/drivers" },
    { icon: FileText, label: "Reports", path: "/admin/reports" },
    { icon: SettingsIcon, label: "Settings", path: "/admin/settings" },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex">
      <aside className="w-64 bg-white border-r border-slate-200 fixed h-full overflow-y-auto hidden md:block" data-testid="admin-sidebar">
        <div className="p-6 border-b border-slate-200">
          <h1 className="text-2xl font-bold text-slate-900" style={{ fontFamily: 'Chivo, sans-serif' }}>MGM Traders</h1>
          <p className="text-xs text-slate-500 uppercase tracking-wider mt-1">Admin Panel</p>
        </div>
        
        <nav className="p-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = window.location.pathname === item.path;
            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-md mb-1 transition-colors text-left ${
                  isActive
                    ? "bg-slate-900 text-white"
                    : "text-slate-700 hover:bg-slate-100"
                }`}
                data-testid={`nav-${item.label.toLowerCase().replace(' ', '-')}`}
              >
                <Icon className="h-5 w-5" />
                <span className="font-medium">{item.label}</span>
              </button>
            );
          })}
          
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-md mt-4 text-slate-700 hover:bg-red-50 hover:text-red-600 transition-colors text-left"
            data-testid="logout-button"
          >
            <LogOut className="h-5 w-5" />
            <span className="font-medium">Logout</span>
          </button>
        </nav>
      </aside>
      
      <main className="flex-1 md:ml-64 p-6 md:p-8">
        {children}
      </main>
    </div>
  );
}