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
import { Plus, Trash2 } from "lucide-react";

export default function PartyRates() {
  const [rates, setRates] = useState([]);
  const [parties, setParties] = useState([]);
  const [items, setItems] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [formData, setFormData] = useState({
    party_id: "",
    item_id: "",
    rate_per_kg: 0,
  });
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/admin/login");
      return;
    }
    fetchData();
  }, [navigate]);

  const fetchData = async () => {
    try {
      const [ratesRes, partiesRes, itemsRes] = await Promise.all([
        api.get("/party-rates"),
        api.get("/parties"),
        api.get("/items"),
      ]);
      setRates(ratesRes.data);
      setParties(partiesRes.data);
      setItems(itemsRes.data);
    } catch (error) {
      toast.error("Error fetching data");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post("/party-rates", formData);
      toast.success("Rate created");
      setIsOpen(false);
      resetForm();
      fetchData();
    } catch (error) {
      toast.error("Error saving rate");
    }
  };

  const handleDelete = async (rateId) => {
    if (!window.confirm("Are you sure you want to delete this rate?")) return;
    try {
      await api.delete(`/party-rates/${rateId}`);
      toast.success("Rate deleted");
      fetchData();
    } catch (error) {
      toast.error("Error deleting rate");
    }
  };

  const resetForm = () => {
    setFormData({ party_id: "", item_id: "", rate_per_kg: 0 });
  };

  const getPartyName = (partyId) => {
    const party = parties.find(p => p.party_id === partyId);
    return party ? party.party_name : "Unknown";
  };

  const getItemName = (itemId) => {
    const item = items.find(i => i.item_id === itemId);
    return item ? item.item_name : "Unknown";
  };

  return (
    <AdminLayout>
      <div className="space-y-6" data-testid="party-rates-page">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-slate-900 tracking-tight" style={{ fontFamily: 'Chivo, sans-serif' }}>Party Item Rates</h1>
            <p className="text-slate-500 mt-1">Set rates for each party-item combination</p>
          </div>
          <Dialog open={isOpen} onOpenChange={(open) => { setIsOpen(open); if (!open) resetForm(); }}>
            <DialogTrigger asChild>
              <Button className="h-12 px-6 font-medium bg-slate-900 text-white hover:bg-slate-800 shadow-md transition-all active:scale-95 rounded-md" data-testid="add-rate-button">
                <Plus className="h-4 w-4 mr-2" /> Add Rate
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-white">
              <DialogHeader>
                <DialogTitle className="text-2xl font-bold text-slate-900" style={{ fontFamily: 'Chivo, sans-serif' }}>Add Party Item Rate</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4" data-testid="rate-form">
                <div>
                  <Label className="text-sm font-semibold text-slate-700 uppercase tracking-wider">Party *</Label>
                  <Select value={formData.party_id} onValueChange={(value) => setFormData({ ...formData, party_id: value })}>
                    <SelectTrigger className="h-12 mt-2 bg-white border-slate-200 focus:border-slate-900 focus:ring-0 rounded-md" data-testid="rate-party-select">
                      <SelectValue placeholder="Select Party" />
                    </SelectTrigger>
                    <SelectContent>
                      {parties.map((party) => (
                        <SelectItem key={party.party_id} value={party.party_id}>
                          {party.party_name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-sm font-semibold text-slate-700 uppercase tracking-wider">Item *</Label>
                  <Select value={formData.item_id} onValueChange={(value) => setFormData({ ...formData, item_id: value })}>
                    <SelectTrigger className="h-12 mt-2 bg-white border-slate-200 focus:border-slate-900 focus:ring-0 rounded-md" data-testid="rate-item-select">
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
                </div>
                <div>
                  <Label className="text-sm font-semibold text-slate-700 uppercase tracking-wider">Rate per KG (₹) *</Label>
                  <Input
                    type="number"
                    step="0.01"
                    value={formData.rate_per_kg}
                    onChange={(e) => setFormData({ ...formData, rate_per_kg: parseFloat(e.target.value) || 0 })}
                    required
                    className="h-12 mt-2 bg-white border-slate-200 focus:border-slate-900 focus:ring-0 rounded-md"
                    data-testid="rate-per-kg-input"
                  />
                </div>
                <Button type="submit" className="w-full h-12 px-6 font-medium bg-slate-900 text-white hover:bg-slate-800 shadow-md rounded-md" data-testid="rate-submit-button">
                  Create
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
          <table className="w-full" data-testid="rates-table">
            <thead className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider font-semibold">
              <tr>
                <th className="px-6 py-3 text-left">Party</th>
                <th className="px-6 py-3 text-left">Item</th>
                <th className="px-6 py-3 text-right">Rate per KG (₹)</th>
                <th className="px-6 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rates.map((rate) => (
                <tr key={rate.rate_id} className="border-b border-slate-100 hover:bg-slate-50/50 transition-colors" data-testid={`rate-row-${rate.rate_id}`}>
                  <td className="px-6 py-4 font-medium text-slate-900">{getPartyName(rate.party_id)}</td>
                  <td className="px-6 py-4 text-slate-600">{getItemName(rate.item_id)}</td>
                  <td className="px-6 py-4 text-right font-mono text-slate-900">₹{rate.rate_per_kg.toFixed(2)}</td>
                  <td className="px-6 py-4 text-right">
                    <button onClick={() => handleDelete(rate.rate_id)} className="text-slate-600 hover:text-red-600" data-testid={`delete-rate-${rate.rate_id}`}>
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {rates.length === 0 && (
            <div className="py-12 text-center text-slate-500">
              No rates found. Add your first rate to get started.
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}