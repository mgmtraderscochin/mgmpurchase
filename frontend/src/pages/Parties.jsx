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

export default function Parties() {
  const [parties, setParties] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [currentParty, setCurrentParty] = useState(null);
  const [formData, setFormData] = useState({
    party_name: "",
    address: "",
    contact: "",
    status: "active",
  });
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/admin/login");
      return;
    }
    fetchParties();
  }, [navigate]);

  const fetchParties = async () => {
    try {
      const response = await api.get("/parties");
      setParties(response.data);
    } catch (error) {
      toast.error("Error fetching parties");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editMode && currentParty) {
        await api.put(`/parties/${currentParty.party_id}`, formData);
        toast.success("Party updated");
      } else {
        await api.post("/parties", formData);
        toast.success("Party created");
      }
      setIsOpen(false);
      resetForm();
      fetchParties();
    } catch (error) {
      toast.error("Error saving party");
    }
  };

  const handleEdit = (party) => {
    setCurrentParty(party);
    setFormData({
      party_name: party.party_name,
      address: party.address,
      contact: party.contact,
      status: party.status,
    });
    setEditMode(true);
    setIsOpen(true);
  };

  const handleDelete = async (partyId) => {
    if (!window.confirm("Are you sure you want to delete this party?")) return;
    try {
      await api.delete(`/parties/${partyId}`);
      toast.success("Party deleted");
      fetchParties();
    } catch (error) {
      toast.error("Error deleting party");
    }
  };

  const resetForm = () => {
    setFormData({ party_name: "", address: "", contact: "", status: "active" });
    setEditMode(false);
    setCurrentParty(null);
  };

  return (
    <AdminLayout>
      <div className="space-y-6" data-testid="parties-page">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-slate-900 tracking-tight" style={{ fontFamily: 'Chivo, sans-serif' }}>Parties</h1>
            <p className="text-slate-500 mt-1">Manage waste paper suppliers</p>
          </div>
          <Dialog open={isOpen} onOpenChange={(open) => { setIsOpen(open); if (!open) resetForm(); }}>
            <DialogTrigger asChild>
              <Button className="h-12 px-6 font-medium bg-slate-900 text-white hover:bg-slate-800 shadow-md transition-all active:scale-95 rounded-md" data-testid="add-party-button">
                <Plus className="h-4 w-4 mr-2" /> Add Party
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-white">
              <DialogHeader>
                <DialogTitle className="text-2xl font-bold text-slate-900" style={{ fontFamily: 'Chivo, sans-serif' }}>
                  {editMode ? "Edit Party" : "Add Party"}
                </DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4" data-testid="party-form">
                <div>
                  <Label className="text-sm font-semibold text-slate-700 uppercase tracking-wider">Party Name *</Label>
                  <Input
                    value={formData.party_name}
                    onChange={(e) => setFormData({ ...formData, party_name: e.target.value })}
                    required
                    className="h-12 mt-2 bg-white border-slate-200 focus:border-slate-900 focus:ring-0 rounded-md"
                    data-testid="party-name-input"
                  />
                </div>
                <div>
                  <Label className="text-sm font-semibold text-slate-700 uppercase tracking-wider">Address *</Label>
                  <Input
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    required
                    className="h-12 mt-2 bg-white border-slate-200 focus:border-slate-900 focus:ring-0 rounded-md"
                    data-testid="party-address-input"
                  />
                </div>
                <div>
                  <Label className="text-sm font-semibold text-slate-700 uppercase tracking-wider">Contact *</Label>
                  <Input
                    value={formData.contact}
                    onChange={(e) => setFormData({ ...formData, contact: e.target.value })}
                    required
                    className="h-12 mt-2 bg-white border-slate-200 focus:border-slate-900 focus:ring-0 rounded-md"
                    data-testid="party-contact-input"
                  />
                </div>
                <div>
                  <Label className="text-sm font-semibold text-slate-700 uppercase tracking-wider">Status</Label>
                  <Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value })}>
                    <SelectTrigger className="h-12 mt-2 bg-white border-slate-200 focus:border-slate-900 focus:ring-0 rounded-md" data-testid="party-status-select">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="inactive">Inactive</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Button type="submit" className="w-full h-12 px-6 font-medium bg-slate-900 text-white hover:bg-slate-800 shadow-md rounded-md" data-testid="party-submit-button">
                  {editMode ? "Update" : "Create"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
          <table className="w-full" data-testid="parties-table">
            <thead className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider font-semibold">
              <tr>
                <th className="px-6 py-3 text-left">Party Name</th>
                <th className="px-6 py-3 text-left">Address</th>
                <th className="px-6 py-3 text-left">Contact</th>
                <th className="px-6 py-3 text-left">Status</th>
                <th className="px-6 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {parties.map((party) => (
                <tr key={party.party_id} className="border-b border-slate-100 hover:bg-slate-50/50 transition-colors" data-testid={`party-row-${party.party_id}`}>
                  <td className="px-6 py-4 font-medium text-slate-900">{party.party_name}</td>
                  <td className="px-6 py-4 text-slate-600">{party.address}</td>
                  <td className="px-6 py-4 text-slate-600">{party.contact}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded text-xs font-semibold ${
                      party.status === "active" ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"
                    }`}>
                      {party.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button onClick={() => handleEdit(party)} className="text-slate-600 hover:text-slate-900 mr-3" data-testid={`edit-party-${party.party_id}`}>
                      <Edit className="h-4 w-4" />
                    </button>
                    <button onClick={() => handleDelete(party.party_id)} className="text-slate-600 hover:text-red-600" data-testid={`delete-party-${party.party_id}`}>
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {parties.length === 0 && (
            <div className="py-12 text-center text-slate-500">
              No parties found. Add your first party to get started.
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}