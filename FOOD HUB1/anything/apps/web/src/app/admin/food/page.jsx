import React, { useState } from "react";
import AdminSidebar from "../../../components/AdminSidebar";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Plus,
  Edit2,
  Trash2,
  X,
  Upload,
  Loader2,
  UtensilsCrossed,
} from "lucide-react";
import { toast } from "sonner";

export default function AdminFood() {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    category: "Fast Food",
    price: "",
    description: "",
    image_url: "",
  });

  const { data, isLoading } = useQuery({
    queryKey: ["admin_food"],
    queryFn: async () => {
      const res = await fetch("/api/food");
      return res.json();
    },
  });

  const mutation = useMutation({
    mutationFn: async (item) => {
      const url = editingItem ? `/api/food/${editingItem.id}` : "/api/food";
      const method = editingItem ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(item),
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["admin_food"]);
      setIsModalOpen(false);
      setEditingItem(null);
      setFormData({
        name: "",
        category: "Fast Food",
        price: "",
        description: "",
        image_url: "",
      });
      toast.success(editingItem ? "Item updated!" : "Item added!");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id) => {
      const res = await fetch(`/api/food/${id}`, { method: "DELETE" });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["admin_food"]);
      toast.success("Item deleted");
    },
  });

  const handleEdit = (item) => {
    setEditingItem(item);
    setFormData(item);
    setIsModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    mutation.mutate(formData);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <AdminSidebar />
      <div className="flex-1 ml-64 p-10">
        <header className="mb-12 flex justify-between items-center">
          <div>
            <h1 className="text-4xl font-black text-gray-800 font-crimson-text">
              Menu Management
            </h1>
            <p className="text-gray-500 mt-2">
              Add, edit or remove food items from your menu.
            </p>
          </div>
          <button
            onClick={() => {
              setEditingItem(null);
              setFormData({
                name: "",
                category: "Fast Food",
                price: "",
                description: "",
                image_url: "",
              });
              setIsModalOpen(true);
            }}
            className="flex items-center gap-2 px-6 py-4 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-2xl shadow-xl shadow-orange-900/20 transition-all"
          >
            <Plus size={20} /> Add New Item
          </button>
        </header>

        {isLoading ? (
          <div className="flex justify-center py-40">
            <Loader2 className="w-12 h-12 text-orange-600 animate-spin" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
            {data?.items?.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-[32px] overflow-hidden shadow-lg border border-gray-100 group"
              >
                <div className="h-56 relative">
                  <img
                    src={item.image_url}
                    className="w-full h-full object-cover"
                    alt={item.name}
                  />
                  <div className="absolute top-4 right-4 flex gap-2">
                    <button
                      onClick={() => handleEdit(item)}
                      className="p-3 bg-white/90 backdrop-blur rounded-xl text-blue-600 hover:bg-blue-600 hover:text-white transition-all shadow-lg"
                    >
                      <Edit2 size={18} />
                    </button>
                    <button
                      onClick={() => {
                        if (confirm("Delete this item?"))
                          deleteMutation.mutate(item.id);
                      }}
                      className="p-3 bg-white/90 backdrop-blur rounded-xl text-red-600 hover:bg-red-600 hover:text-white transition-all shadow-lg"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
                <div className="p-8">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-xl font-bold text-gray-800">
                        {item.name}
                      </h3>
                      <span className="text-xs font-black uppercase tracking-widest text-orange-600">
                        {item.category}
                      </span>
                    </div>
                    <span className="text-2xl font-black text-gray-900">
                      ${item.price}
                    </span>
                  </div>
                  <p className="text-gray-500 text-sm line-clamp-2">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Add/Edit Modal */}
        {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-sm">
            <div className="bg-white rounded-[40px] shadow-2xl w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in duration-300">
              <div className="p-8 bg-gray-900 text-white flex justify-between items-center">
                <h2 className="text-2xl font-black font-crimson-text">
                  {editingItem ? "Edit Food Item" : "Add New Food Item"}
                </h2>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="p-2 hover:bg-white/10 rounded-full transition-colors"
                >
                  <X size={24} />
                </button>
              </div>
              <form onSubmit={handleSubmit} className="p-10 space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-2">
                    <label className="text-xs font-black uppercase tracking-widest text-gray-400">
                      Food Name
                    </label>
                    <input
                      required
                      value={formData.name}
                      onChange={(e) =>
                        setFormData({ ...formData, name: e.target.value })
                      }
                      className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-orange-500 outline-none font-bold"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-black uppercase tracking-widest text-gray-400">
                      Category
                    </label>
                    <select
                      value={formData.category}
                      onChange={(e) =>
                        setFormData({ ...formData, category: e.target.value })
                      }
                      className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-orange-500 outline-none font-bold"
                    >
                      <option>Fast Food</option>
                      <option>Beverages</option>
                      <option>Desserts</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-black uppercase tracking-widest text-gray-400">
                      Price ($)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      value={formData.price}
                      onChange={(e) =>
                        setFormData({ ...formData, price: e.target.value })
                      }
                      className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-orange-500 outline-none font-bold"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-black uppercase tracking-widest text-gray-400">
                      Image URL
                    </label>
                    <input
                      required
                      value={formData.image_url}
                      onChange={(e) =>
                        setFormData({ ...formData, image_url: e.target.value })
                      }
                      className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-orange-500 outline-none font-bold"
                      placeholder="https://images.unsplash.com/..."
                    />
                  </div>
                  <div className="md:col-span-2 space-y-2">
                    <label className="text-xs font-black uppercase tracking-widest text-gray-400">
                      Description
                    </label>
                    <textarea
                      required
                      rows="3"
                      value={formData.description}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          description: e.target.value,
                        })
                      }
                      className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-orange-500 outline-none font-bold"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={mutation.isLoading}
                  className="w-full py-5 bg-orange-600 hover:bg-orange-700 text-white font-black rounded-[20px] shadow-xl shadow-orange-900/20 transition-all flex items-center justify-center gap-3 text-lg"
                >
                  {mutation.isLoading ? (
                    <Loader2 className="animate-spin" />
                  ) : editingItem ? (
                    "Update Item"
                  ) : (
                    "Create Item"
                  )}
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
