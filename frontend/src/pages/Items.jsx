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

export default function Items() {
  const [items, setItems] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [currentItem, setCurrentItem] = useState(null);
  const [formData, setFormData] = useState({
    item_name: "",
    category: "",
    status: "active",
  });
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/admin/login");
      return;
    }
    fetchItems();
  }, [navigate]);

  const fetchItems = async () => {
    try {
      const response = await api.get("/items");
      setItems(response.data);
    } catch (error) {
      toast.error("Error fetching items");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editMode && currentItem) {
        await api.put(`/items/${currentItem.item_id}`, formData);
        toast.success("Item updated");
      } else {
        await api.post("/items", formData);
        toast.success("Item created");
      }
      setIsOpen(false);
      resetForm();
      fetchItems();
    } catch (error) {
      toast.error("Error saving item");
    }
  };

  const handleEdit = (item) => {
    setCurrentItem(item);
    setFormData({
      item_name: item.item_name,
      category: item.category,
      status: item.status,
    });
    setEditMode(true);
    setIsOpen(true);
  };

  const handleDelete = async (itemId) => {
    if (!window.confirm("Are you sure you want to delete this item?")) return;
    try {
      await api.delete(`/items/${itemId}`);
      toast.success("Item deleted");
      fetchItems();
    } catch (error) {
      toast.error("Error deleting item");
    }
  };

  const resetForm = () => {
    setFormData({ item_name: "", category: "", status: "active" });
    setEditMode(false);
    setCurrentItem(null);
  };

  return (
    <AdminLayout>
      <div className="space-y-6" data-testid="items-page">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-slate-900 tracking-tight" style={{ fontFamily: 'Chivo, sans-serif' }}>Items</h1>
            <p className="text-slate-500 mt-1">Manage waste paper types</p>
          </div>
          <Dialog open={isOpen} onOpenChange={(open) => { setIsOpen(open); if (!open) resetForm(); }}>
            <DialogTrigger asChild>
              <Button className="h-12 px-6 font-medium bg-slate-900 text-white hover:bg-slate-800 shadow-md transition-all active:scale-95 rounded-md" data-testid="add-item-button">
                <Plus className="h-4 w-4 mr-2" /> Add Item
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-white">
              <DialogHeader>
                <DialogTitle className="text-2xl font-bold text-slate-900" style={{ fontFamily: 'Chivo, sans-serif' }}>
                  {editMode ? "Edit Item" : "Add Item"}
                </DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4" data-testid="item-form">
                <div>
                  <Label className="text-sm font-semibold text-slate-700 uppercase tracking-wider">Item Name *</Label>
                  <Input
                    value={formData.item_name}
                    onChange={(e) => setFormData({ ...formData, item_name: e.target.value })}
                    required
                    className="h-12 mt-2 bg-white border-slate-200 focus:border-slate-900 focus:ring-0 rounded-md"
                    data-testid="item-name-input"
                  />
                </div>
                <div>
                  <Label className="text-sm font-semibold text-slate-700 uppercase tracking-wider">Category *</Label>
                  <Input
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    required
                    className="h-12 mt-2 bg-white border-slate-200 focus:border-slate-900 focus:ring-0 rounded-md"
                    data-testid="item-category-input"
                  />
                </div>
                <div>
                  <Label className="text-sm font-semibold text-slate-700 uppercase tracking-wider">Status</Label>
                  <Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value })}>
                    <SelectTrigger className="h-12 mt-2 bg-white border-slate-200 focus:border-slate-900 focus:ring-0 rounded-md" data-testid="item-status-select">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="inactive">Inactive</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Button type="submit" className="w-full h-12 px-6 font-medium bg-slate-900 text-white hover:bg-slate-800 shadow-md rounded-md" data-testid="item-submit-button">
                  {editMode ? "Update" : "Create"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
          <table className="w-full" data-testid="items-table">
            <thead className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider font-semibold">
              <tr>
                <th className="px-6 py-3 text-left">Item Name</th>
                <th className="px-6 py-3 text-left">Category</th>
                <th className="px-6 py-3 text-left">Status</th>
                <th className="px-6 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.item_id} className="border-b border-slate-100 hover:bg-slate-50/50 transition-colors" data-testid={`item-row-${item.item_id}`}>
                  <td className="px-6 py-4 font-medium text-slate-900">{item.item_name}</td>
                  <td className="px-6 py-4 text-slate-600">{item.category}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded text-xs font-semibold ${
                      item.status === "active" ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"
                    }`}>
                      {item.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button onClick={() => handleEdit(item)} className="text-slate-600 hover:text-slate-900 mr-3" data-testid={`edit-item-${item.item_id}`}>
                      <Edit className="h-4 w-4" />
                    </button>
                    <button onClick={() => handleDelete(item.item_id)} className="text-slate-600 hover:text-red-600" data-testid={`delete-item-${item.item_id}`}>
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {items.length === 0 && (
            <div className="py-12 text-center text-slate-500">
              No items found. Add your first item to get started.
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}