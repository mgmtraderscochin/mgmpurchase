import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "@/lib/api";
import AdminLayout from "@/components/AdminLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Plus, Edit, Trash2 } from "lucide-react";

export default function Drivers() {
  const [drivers, setDrivers] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [currentDriver, setCurrentDriver] = useState(null);
  const [formData, setFormData] = useState({
    driver_name: "",
    phone: "",
    license_no: "",
    status: "active",
  });
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/admin/login");
      return;
    }
    fetchDrivers();
  }, [navigate]);

  const fetchDrivers = async () => {
    try {
      const response = await api.get("/drivers");
      setDrivers(response.data);
    } catch (error) {
      toast.error("Error fetching drivers");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editMode && currentDriver) {
        await api.put(`/drivers/${currentDriver.driver_id}`, formData);
        toast.success("Driver updated");
      } else {
        await api.post("/drivers", formData);
        toast.success("Driver created");
      }
      setIsOpen(false);
      resetForm();
      fetchDrivers();
    } catch (error) {
      toast.error("Error saving driver");
    }
  };

  const handleEdit = (driver) => {
    setCurrentDriver(driver);
    setFormData({
      driver_name: driver.driver_name,
      phone: driver.phone,
      license_no: driver.license_no,
      status: driver.status,
    });
    setEditMode(true);
    setIsOpen(true);
  };

  const handleDelete = async (driverId) => {
    if (!window.confirm("Are you sure you want to delete this driver?")) return;
    try {
      await api.delete(`/drivers/${driverId}`);
      toast.success("Driver deleted");
      fetchDrivers();
    } catch (error) {
      toast.error("Error deleting driver");
    }
  };

  const resetForm = () => {
    setFormData({ driver_name: "", phone: "", license_no: "", status: "active" });
    setEditMode(false);
    setCurrentDriver(null);
  };

  return (
    <AdminLayout>
      <div className="space-y-6" data-testid="drivers-page">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-slate-900 tracking-tight" style={{ fontFamily: 'Chivo, sans-serif' }}>Drivers</h1>
            <p className="text-slate-500 mt-1">Manage driver information</p>
          </div>
          <Dialog open={isOpen} onOpenChange={(open) => { setIsOpen(open); if (!open) resetForm(); }}>
            <DialogTrigger asChild>
              <Button className="h-12 px-6 font-medium bg-slate-900 text-white hover:bg-slate-800 shadow-md transition-all active:scale-95 rounded-md" data-testid="add-driver-button">
                <Plus className="h-4 w-4 mr-2" /> Add Driver
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-white">
              <DialogHeader>
                <DialogTitle className="text-2xl font-bold text-slate-900" style={{ fontFamily: 'Chivo, sans-serif' }}>
                  {editMode ? "Edit Driver" : "Add Driver"}
                </DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4" data-testid="driver-form">
                <div>
                  <Label className="text-sm font-semibold text-slate-700 uppercase tracking-wider">Driver Name *</Label>
                  <Input
                    value={formData.driver_name}
                    onChange={(e) => setFormData({ ...formData, driver_name: e.target.value })}
                    required
                    className="h-12 mt-2 bg-white border-slate-200 focus:border-slate-900 focus:ring-0 rounded-md"
                    data-testid="driver-name-input"
                  />
                </div>
                <div>
                  <Label className="text-sm font-semibold text-slate-700 uppercase tracking-wider">Phone *</Label>
                  <Input
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    required
                    className="h-12 mt-2 bg-white border-slate-200 focus:border-slate-900 focus:ring-0 rounded-md"
                    data-testid="driver-phone-input"
                  />
                </div>
                <div>
                  <Label className="text-sm font-semibold text-slate-700 uppercase tracking-wider">License No *</Label>
                  <Input
                    value={formData.license_no}
                    onChange={(e) => setFormData({ ...formData, license_no: e.target.value })}
                    required
                    className="h-12 mt-2 bg-white border-slate-200 focus:border-slate-900 focus:ring-0 rounded-md"
                    data-testid="driver-license-input"
                  />
                </div>
                <div>
                  <Label className="text-sm font-semibold text-slate-700 uppercase tracking-wider">Status</Label>
                  <Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value })}>
                    <SelectTrigger className="h-12 mt-2 bg-white border-slate-200 focus:border-slate-900 focus:ring-0 rounded-md" data-testid="driver-status-select">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="inactive">Inactive</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Button type="submit" className="w-full h-12 px-6 font-medium bg-slate-900 text-white hover:bg-slate-800 shadow-md rounded-md" data-testid="driver-submit-button">
                  {editMode ? "Update" : "Create"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
          <table className="w-full" data-testid="drivers-table">
            <thead className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider font-semibold">
              <tr>
                <th className="px-6 py-3 text-left">Name</th>
                <th className="px-6 py-3 text-left">Phone</th>
                <th className="px-6 py-3 text-left">License No</th>
                <th className="px-6 py-3 text-left">Status</th>
                <th className="px-6 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {drivers.map((driver) => (
                <tr key={driver.driver_id} className="border-b border-slate-100 hover:bg-slate-50/50 transition-colors" data-testid={`driver-row-${driver.driver_id}`}>
                  <td className="px-6 py-4 font-medium text-slate-900">{driver.driver_name}</td>
                  <td className="px-6 py-4 text-slate-600">{driver.phone}</td>
                  <td className="px-6 py-4 text-slate-600 font-mono">{driver.license_no}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded text-xs font-semibold ${
                      driver.status === "active" ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"
                    }`}>
                      {driver.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button onClick={() => handleEdit(driver)} className="text-slate-600 hover:text-slate-900 mr-3" data-testid={`edit-driver-${driver.driver_id}`}>
                      <Edit className="h-4 w-4" />
                    </button>
                    <button onClick={() => handleDelete(driver.driver_id)} className="text-slate-600 hover:text-red-600" data-testid={`delete-driver-${driver.driver_id}`}>
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {drivers.length === 0 && (
            <div className="py-12 text-center text-slate-500">
              No drivers found. Add your first driver to get started.
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}