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

export default function Vehicles() {
  const [vehicles, setVehicles] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [currentVehicle, setCurrentVehicle] = useState(null);
  const [formData, setFormData] = useState({
    vehicle_name: "",
    vehicle_number: "",
    mileage_km_per_liter: 0,
    fuel_cost_per_liter: 0,
    status: "active",
  });
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/admin/login");
      return;
    }
    fetchVehicles();
  }, [navigate]);

  const fetchVehicles = async () => {
    try {
      const response = await api.get("/vehicles");
      setVehicles(response.data);
    } catch (error) {
      toast.error("Error fetching vehicles");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editMode && currentVehicle) {
        await api.put(`/vehicles/${currentVehicle.vehicle_id}`, formData);
        toast.success("Vehicle updated");
      } else {
        await api.post("/vehicles", formData);
        toast.success("Vehicle created");
      }
      setIsOpen(false);
      resetForm();
      fetchVehicles();
    } catch (error) {
      toast.error("Error saving vehicle");
    }
  };

  const handleEdit = (vehicle) => {
    setCurrentVehicle(vehicle);
    setFormData({
      vehicle_name: vehicle.vehicle_name,
      vehicle_number: vehicle.vehicle_number,
      mileage_km_per_liter: vehicle.mileage_km_per_liter,
      fuel_cost_per_liter: vehicle.fuel_cost_per_liter,
      status: vehicle.status,
    });
    setEditMode(true);
    setIsOpen(true);
  };

  const handleDelete = async (vehicleId) => {
    if (!window.confirm("Are you sure you want to delete this vehicle?")) return;
    try {
      await api.delete(`/vehicles/${vehicleId}`);
      toast.success("Vehicle deleted");
      fetchVehicles();
    } catch (error) {
      toast.error("Error deleting vehicle");
    }
  };

  const resetForm = () => {
    setFormData({ vehicle_name: "", vehicle_number: "", mileage_km_per_liter: 0, fuel_cost_per_liter: 0, status: "active" });
    setEditMode(false);
    setCurrentVehicle(null);
  };

  return (
    <AdminLayout>
      <div className="space-y-6" data-testid="vehicles-page">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-slate-900 tracking-tight" style={{ fontFamily: 'Chivo, sans-serif' }}>Vehicles</h1>
            <p className="text-slate-500 mt-1">Manage fleet and fuel costs</p>
          </div>
          <Dialog open={isOpen} onOpenChange={(open) => { setIsOpen(open); if (!open) resetForm(); }}>
            <DialogTrigger asChild>
              <Button className="h-12 px-6 font-medium bg-slate-900 text-white hover:bg-slate-800 shadow-md transition-all active:scale-95 rounded-md" data-testid="add-vehicle-button">
                <Plus className="h-4 w-4 mr-2" /> Add Vehicle
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-white">
              <DialogHeader>
                <DialogTitle className="text-2xl font-bold text-slate-900" style={{ fontFamily: 'Chivo, sans-serif' }}>
                  {editMode ? "Edit Vehicle" : "Add Vehicle"}
                </DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4" data-testid="vehicle-form">
                <div>
                  <Label className="text-sm font-semibold text-slate-700 uppercase tracking-wider">Vehicle Name *</Label>
                  <Input
                    value={formData.vehicle_name}
                    onChange={(e) => setFormData({ ...formData, vehicle_name: e.target.value })}
                    required
                    className="h-12 mt-2 bg-white border-slate-200 focus:border-slate-900 focus:ring-0 rounded-md"
                    data-testid="vehicle-name-input"
                  />
                </div>
                <div>
                  <Label className="text-sm font-semibold text-slate-700 uppercase tracking-wider">Vehicle Number *</Label>
                  <Input
                    value={formData.vehicle_number}
                    onChange={(e) => setFormData({ ...formData, vehicle_number: e.target.value })}
                    required
                    className="h-12 mt-2 bg-white border-slate-200 focus:border-slate-900 focus:ring-0 rounded-md"
                    data-testid="vehicle-number-input"
                  />
                </div>
                <div>
                  <Label className="text-sm font-semibold text-slate-700 uppercase tracking-wider">Mileage (KM/L) *</Label>
                  <Input
                    type="number"
                    step="0.1"
                    value={formData.mileage_km_per_liter}
                    onChange={(e) => setFormData({ ...formData, mileage_km_per_liter: parseFloat(e.target.value) || 0 })}
                    required
                    className="h-12 mt-2 bg-white border-slate-200 focus:border-slate-900 focus:ring-0 rounded-md"
                    data-testid="vehicle-mileage-input"
                  />
                </div>
                <div>
                  <Label className="text-sm font-semibold text-slate-700 uppercase tracking-wider">Fuel Cost per Liter (₹) *</Label>
                  <Input
                    type="number"
                    step="0.01"
                    value={formData.fuel_cost_per_liter}
                    onChange={(e) => setFormData({ ...formData, fuel_cost_per_liter: parseFloat(e.target.value) || 0 })}
                    required
                    className="h-12 mt-2 bg-white border-slate-200 focus:border-slate-900 focus:ring-0 rounded-md"
                    data-testid="vehicle-fuel-cost-input"
                  />
                </div>
                <div>
                  <Label className="text-sm font-semibold text-slate-700 uppercase tracking-wider">Status</Label>
                  <Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value })}>
                    <SelectTrigger className="h-12 mt-2 bg-white border-slate-200 focus:border-slate-900 focus:ring-0 rounded-md" data-testid="vehicle-status-select">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="inactive">Inactive</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Button type="submit" className="w-full h-12 px-6 font-medium bg-slate-900 text-white hover:bg-slate-800 shadow-md rounded-md" data-testid="vehicle-submit-button">
                  {editMode ? "Update" : "Create"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
          <table className="w-full" data-testid="vehicles-table">
            <thead className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider font-semibold">
              <tr>
                <th className="px-6 py-3 text-left">Name</th>
                <th className="px-6 py-3 text-left">Number</th>
                <th className="px-6 py-3 text-right">Mileage</th>
                <th className="px-6 py-3 text-right">Fuel Cost</th>
                <th className="px-6 py-3 text-left">Status</th>
                <th className="px-6 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {vehicles.map((vehicle) => (
                <tr key={vehicle.vehicle_id} className="border-b border-slate-100 hover:bg-slate-50/50 transition-colors" data-testid={`vehicle-row-${vehicle.vehicle_id}`}>
                  <td className="px-6 py-4 font-medium text-slate-900">{vehicle.vehicle_name}</td>
                  <td className="px-6 py-4 text-slate-600 font-mono">{vehicle.vehicle_number}</td>
                  <td className="px-6 py-4 text-right text-slate-600">{vehicle.mileage_km_per_liter} km/l</td>
                  <td className="px-6 py-4 text-right text-slate-600">₹{vehicle.fuel_cost_per_liter}/L</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded text-xs font-semibold ${
                      vehicle.status === "active" ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"
                    }`}>
                      {vehicle.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button onClick={() => handleEdit(vehicle)} className="text-slate-600 hover:text-slate-900 mr-3" data-testid={`edit-vehicle-${vehicle.vehicle_id}`}>
                      <Edit className="h-4 w-4" />
                    </button>
                    <button onClick={() => handleDelete(vehicle.vehicle_id)} className="text-slate-600 hover:text-red-600" data-testid={`delete-vehicle-${vehicle.vehicle_id}`}>
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {vehicles.length === 0 && (
            <div className="py-12 text-center text-slate-500">
              No vehicles found. Add your first vehicle to get started.
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}