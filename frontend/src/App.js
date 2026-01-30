import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import WorkerEntry from "@/pages/WorkerEntry";
import AdminLogin from "@/pages/AdminLogin";
import AdminDashboard from "@/pages/AdminDashboard";
import Parties from "@/pages/Parties";
import Items from "@/pages/Items";
import PartyRates from "@/pages/PartyRates";
import Vehicles from "@/pages/Vehicles";
import Drivers from "@/pages/Drivers";
import Settings from "@/pages/Settings";
import Reports from "@/pages/Reports";
import { Toaster } from "@/components/ui/sonner";
import "@/App.css";

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<WorkerEntry />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/parties" element={<Parties />} />
          <Route path="/admin/items" element={<Items />} />
          <Route path="/admin/party-rates" element={<PartyRates />} />
          <Route path="/admin/vehicles" element={<Vehicles />} />
          <Route path="/admin/drivers" element={<Drivers />} />
          <Route path="/admin/settings" element={<Settings />} />
          <Route path="/admin/reports" element={<Reports />} />
        </Routes>
      </BrowserRouter>
      <Toaster position="top-center" />
    </div>
  );
}

export default App;