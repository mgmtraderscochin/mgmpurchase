import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { API } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Plus, Trash2 } from "lucide-react";

export default function WorkerEntry() {
  const [parties, setParties] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [items, setItems] = useState([]);
  
  const [formData, setFormData] = useState({
    party_id: "",
    vehicle_id: "",
    driver_id: "",
    workers_count: 1,
    hours_worked: 0,
    km_travelled: 0,
  });
  
  const [itemRows, setItemRows] = useState([{ item_id: "", quantity_kg: 0 }]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchMasterData();
  }, []);

  const fetchMasterData = async () => {
    try {
      const [partiesRes, vehiclesRes, driversRes, itemsRes] = await Promise.all([
        axios.get(`${API}/parties`),
        axios.get(`${API}/vehicles`),
        axios.get(`${API}/drivers`),
        axios.get(`${API}/items`),
      ]);
      
      setParties(partiesRes.data.filter(p => p.status === "active"));
      setVehicles(vehiclesRes.data.filter(v => v.status === "active"));
      setDrivers(driversRes.data.filter(d => d.status === "active"));
      setItems(itemsRes.data.filter(i => i.status === "active"));
    } catch (error) {
      console.error("Error fetching master data:", error);
    }
  };

  const addItemRow = () => {
    setItemRows([...itemRows, { item_id: "", quantity_kg: 0 }]);
  };

  const removeItemRow = (index) => {
    if (itemRows.length > 1) {
      setItemRows(itemRows.filter((_, i) => i !== index));
    }
  };

  const updateItemRow = (index, field, value) => {
    const updated = [...itemRows];
    updated[index][field] = value;
    setItemRows(updated);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation
    if (!formData.party_id || !formData.vehicle_id || !formData.driver_id) {
      toast.error("Please fill all required fields");
      return;
    }
    
    if (formData.workers_count < 1) {
      toast.error("Workers count must be at least 1");
      return;
    }
    
    if (formData.hours_worked <= 0 || formData.km_travelled <= 0) {
      toast.error("Hours and KM must be greater than 0");
      return;
    }
    
    const validItems = itemRows.filter(row => row.item_id && row.quantity_kg > 0);
    if (validItems.length === 0) {
      toast.error("Please add at least one item with quantity > 0");
      return;
    }
    
    setLoading(true);
    
    try {
      await axios.post(`${API}/purchase/entry`, {
        ...formData,
        items: validItems,
      });
      
      toast.success("Entry Saved Successfully");
      
      // Reset form
      setFormData({
        party_id: "",
        vehicle_id: "",
        driver_id: "",
        workers_count: 1,
        hours_worked: 0,
        km_travelled: 0,
      });
      setItemRows([{ item_id: "", quantity_kg: 0 }]);
    } catch (error) {
      toast.error(error.response?.data?.detail || "Error saving entry");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4">
      <div className="max-w-md mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-slate-900 tracking-tight mb-2" style={{ fontFamily: 'Chivo, sans-serif' }} data-testid="worker-entry-title">
            MGM Traders
          </h1>
          <p className="text-sm uppercase tracking-wider text-slate-500">Purchase Entry</p>
        </div>
        
        <form onSubmit={handleSubmit} className="bg-white border border-slate-200 p-6 rounded-lg shadow-sm" data-testid="worker-entry-form">
          <div className="space-y-6">
            <div>
              <Label className="text-sm font-semibold text-slate-700 uppercase tracking-wider">Party *</Label>
              <Select value={formData.party_id} onValueChange={(value) => setFormData({...formData, party_id: value})}>
                <SelectTrigger className="h-12 mt-2 bg-white border-slate-200 focus:border-slate-900 focus:ring-0 transition-colors rounded-md" data-testid="party-select">
                  <SelectValue placeholder="Select Party" />
                </SelectTrigger>
                <SelectContent>
                  {parties.map((party) => (
                    <SelectItem key={party.party_id} value={party.party_id} data-testid={`party-option-${party.party_id}`}>
                      {party.party_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label className="text-sm font-semibold text-slate-700 uppercase tracking-wider">Vehicle *</Label>
              <Select value={formData.vehicle_id} onValueChange={(value) => setFormData({...formData, vehicle_id: value})}>
                <SelectTrigger className="h-12 mt-2 bg-white border-slate-200 focus:border-slate-900 focus:ring-0 transition-colors rounded-md" data-testid="vehicle-select">
                  <SelectValue placeholder="Select Vehicle" />
                </SelectTrigger>
                <SelectContent>
                  {vehicles.map((vehicle) => (
                    <SelectItem key={vehicle.vehicle_id} value={vehicle.vehicle_id} data-testid={`vehicle-option-${vehicle.vehicle_id}`}>
                      {vehicle.vehicle_name} - {vehicle.vehicle_number}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label className="text-sm font-semibold text-slate-700 uppercase tracking-wider">Driver *</Label>
              <Select value={formData.driver_id} onValueChange={(value) => setFormData({...formData, driver_id: value})}>
                <SelectTrigger className="h-12 mt-2 bg-white border-slate-200 focus:border-slate-900 focus:ring-0 transition-colors rounded-md" data-testid="driver-select">
                  <SelectValue placeholder="Select Driver" />
                </SelectTrigger>
                <SelectContent>
                  {drivers.map((driver) => (
                    <SelectItem key={driver.driver_id} value={driver.driver_id} data-testid={`driver-option-${driver.driver_id}`}>
                      {driver.driver_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label className="text-sm font-semibold text-slate-700 uppercase tracking-wider">Workers *</Label>
                <Input
                  type="number"
                  min="1"
                  value={formData.workers_count}
                  onChange={(e) => setFormData({...formData, workers_count: parseInt(e.target.value) || 1})}
                  className="h-12 mt-2 bg-white border-slate-200 focus:border-slate-900 focus:ring-0 transition-colors rounded-md"
                  data-testid="workers-input"
                />
              </div>
              
              <div>
                <Label className="text-sm font-semibold text-slate-700 uppercase tracking-wider">Hours *</Label>
                <Input
                  type="number"
                  step="0.5"
                  min="0.1"
                  value={formData.hours_worked}
                  onChange={(e) => setFormData({...formData, hours_worked: parseFloat(e.target.value) || 0})}
                  className="h-12 mt-2 bg-white border-slate-200 focus:border-slate-900 focus:ring-0 transition-colors rounded-md"
                  data-testid="hours-input"
                />
              </div>
              
              <div>
                <Label className="text-sm font-semibold text-slate-700 uppercase tracking-wider">KM *</Label>
                <Input
                  type="number"
                  step="0.1"
                  min="0.1"
                  value={formData.km_travelled}
                  onChange={(e) => setFormData({...formData, km_travelled: parseFloat(e.target.value) || 0})}
                  className="h-12 mt-2 bg-white border-slate-200 focus:border-slate-900 focus:ring-0 transition-colors rounded-md"
                  data-testid="km-input"
                />
              </div>
            </div>
            
            <div>
              <div className="flex justify-between items-center mb-3">
                <Label className="text-sm font-semibold text-slate-700 uppercase tracking-wider">Items *</Label>
                <Button
                  type="button"
                  onClick={addItemRow}
                  variant="outline"
                  size="sm"
                  className="h-9 px-3 border-2 border-slate-200 bg-transparent hover:bg-slate-50 text-slate-900 rounded-md"
                  data-testid="add-item-button"
                >
                  <Plus className="h-4 w-4 mr-1" /> Add Item
                </Button>
              </div>
              
              <div className="space-y-3">
                {itemRows.map((row, index) => (
                  <div key={index} className="flex gap-2" data-testid={`item-row-${index}`}>
                    <Select
                      value={row.item_id}
                      onValueChange={(value) => updateItemRow(index, "item_id", value)}
                    >
                      <SelectTrigger className="h-12 bg-white border-slate-200 focus:border-slate-900 focus:ring-0 transition-colors rounded-md flex-1" data-testid={`item-select-${index}`}>
                        <SelectValue placeholder="Select Item" />
                      </SelectTrigger>
                      <SelectContent>
                        {items.map((item) => (
                          <SelectItem key={item.item_id} value={item.item_id}>
                            {item.item_name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    
                    <Input
                      type="number"
                      step="0.1"
                      min="0"
                      placeholder="KG"
                      value={row.quantity_kg}
                      onChange={(e) => updateItemRow(index, "quantity_kg", parseFloat(e.target.value) || 0)}
                      className="h-12 w-24 bg-white border-slate-200 focus:border-slate-900 focus:ring-0 transition-colors rounded-md"
                      data-testid={`quantity-input-${index}`}
                    />
                    
                    {itemRows.length > 1 && (
                      <Button
                        type="button"
                        onClick={() => removeItemRow(index)}
                        variant="outline"
                        size="icon"
                        className="h-12 w-12 border-2 border-slate-200 bg-transparent hover:bg-red-50 hover:border-red-300 text-slate-700 hover:text-red-600 rounded-md"
                        data-testid={`remove-item-${index}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </div>
            
            <Button
              type="submit"
              disabled={loading}
              className="w-full h-12 px-6 font-medium bg-slate-900 text-white hover:bg-slate-800 shadow-md transition-all active:scale-95 rounded-md mt-6"
              data-testid="submit-entry-button"
            >
              {loading ? "Saving..." : "Submit Entry"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}