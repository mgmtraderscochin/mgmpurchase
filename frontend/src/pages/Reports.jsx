import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "@/lib/api";
import AdminLayout from "@/components/AdminLayout";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Download } from "lucide-react";

export default function Reports() {
  const [purchases, setPurchases] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/admin/login");
      return;
    }
    fetchReports();
  }, [navigate]);

  const fetchReports = async () => {
    try {
      const response = await api.get("/reports/purchases");
      setPurchases(response.data);
    } catch (error) {
      toast.error("Error fetching reports");
    } finally {
      setLoading(false);
    }
  };

  const downloadCSV = () => {
    const headers = [
      "Date",
      "Purchase ID",
      "Party",
      "Vehicle",
      "Driver",
      "Workers",
      "Hours",
      "KM",
      "Purchase Cost",
      "Worker Cost",
      "Vehicle Cost",
      "Total Cost"
    ];

    const rows = purchases.map(p => [
      new Date(p.entry_date).toLocaleString(),
      p.purchase_id,
      p.party_name,
      p.vehicle_name,
      p.driver_name,
      p.workers_count,
      p.hours_worked,
      p.km_travelled,
      p.purchase_cost?.toFixed(2) || "0.00",
      p.worker_cost?.toFixed(2) || "0.00",
      p.vehicle_cost?.toFixed(2) || "0.00",
      p.total_cost?.toFixed(2) || "0.00"
    ]);

    const csv = [
      headers.join(","),
      ...rows.map(row => row.join(","))
    ].join("\n");

    const blob = new Blob([csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `purchases_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    toast.success("CSV downloaded");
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
      <div className="space-y-6" data-testid="reports-page">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-slate-900 tracking-tight" style={{ fontFamily: 'Chivo, sans-serif' }}>Reports</h1>
            <p className="text-slate-500 mt-1">View all purchase transactions</p>
          </div>
          <Button
            onClick={downloadCSV}
            disabled={purchases.length === 0}
            className="h-12 px-6 font-medium bg-slate-900 text-white hover:bg-slate-800 shadow-md transition-all active:scale-95 rounded-md"
            data-testid="download-csv-button"
          >
            <Download className="h-4 w-4 mr-2" /> Download CSV
          </Button>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-x-auto">
          <table className="w-full" data-testid="reports-table">
            <thead className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider font-semibold">
              <tr>
                <th className="px-6 py-3 text-left">Date</th>
                <th className="px-6 py-3 text-left">Party</th>
                <th className="px-6 py-3 text-left">Vehicle</th>
                <th className="px-6 py-3 text-left">Driver</th>
                <th className="px-6 py-3 text-right">Workers</th>
                <th className="px-6 py-3 text-right">Hours</th>
                <th className="px-6 py-3 text-right">KM</th>
                <th className="px-6 py-3 text-right">Total Cost</th>
              </tr>
            </thead>
            <tbody>
              {purchases.map((purchase) => (
                <tr key={purchase.purchase_id} className="border-b border-slate-100 hover:bg-slate-50/50 transition-colors" data-testid={`report-row-${purchase.purchase_id}`}>
                  <td className="px-6 py-4 text-slate-600 text-sm">
                    {new Date(purchase.entry_date).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 font-medium text-slate-900">{purchase.party_name}</td>
                  <td className="px-6 py-4 text-slate-600">{purchase.vehicle_name}</td>
                  <td className="px-6 py-4 text-slate-600">{purchase.driver_name}</td>
                  <td className="px-6 py-4 text-right text-slate-600">{purchase.workers_count}</td>
                  <td className="px-6 py-4 text-right text-slate-600">{purchase.hours_worked}</td>
                  <td className="px-6 py-4 text-right text-slate-600">{purchase.km_travelled}</td>
                  <td className="px-6 py-4 text-right font-semibold text-slate-900">
                    ₹{purchase.total_cost?.toLocaleString() || "0.00"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {purchases.length === 0 && (
            <div className="py-12 text-center text-slate-500">
              No purchases recorded yet.
            </div>
          )}
        </div>

        {purchases.length > 0 && (
          <div className="bg-white border border-slate-200 rounded-lg shadow-sm p-6">
            <h3 className="text-lg font-bold text-slate-900 mb-4" style={{ fontFamily: 'Chivo, sans-serif' }}>Summary</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="border-l-4 border-slate-900 pl-4">
                <p className="text-sm text-slate-500 uppercase tracking-wider">Total Purchases</p>
                <p className="text-2xl font-bold text-slate-900">{purchases.length}</p>
              </div>
              <div className="border-l-4 border-slate-900 pl-4">
                <p className="text-sm text-slate-500 uppercase tracking-wider">Total Cost</p>
                <p className="text-2xl font-bold text-slate-900">
                  ₹{purchases.reduce((sum, p) => sum + (p.total_cost || 0), 0).toLocaleString()}
                </p>
              </div>
              <div className="border-l-4 border-slate-900 pl-4">
                <p className="text-sm text-slate-500 uppercase tracking-wider">Total KM</p>
                <p className="text-2xl font-bold text-slate-900">
                  {purchases.reduce((sum, p) => sum + (p.km_travelled || 0), 0).toLocaleString()}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}