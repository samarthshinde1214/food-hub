import React, { useState, useEffect } from "react";
import Navbar from "../../components/Navbar";
import { useCart } from "../../context/CartContext";
import { useQuery } from "@tanstack/react-query";
import { ShoppingCart, Search, Filter, Loader2, ArrowLeft } from "lucide-react";
import { toast } from "sonner";

export default function MenuPage() {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");
  const { addToCart } = useCart();

  const { data, isLoading, error } = useQuery({
    queryKey: ["food_items", selectedCategory],
    queryFn: async () => {
      const url =
        selectedCategory === "All"
          ? "/api/food"
          : `/api/food?category=${selectedCategory}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch menu");
      return res.json();
    },
  });

  const categories = ["All", "Fast Food", "Beverages", "Desserts"];

  const filteredItems = data?.items?.filter((item) =>
    item.name.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const handleAddToCart = (item) => {
    addToCart(item);
    toast.success(`${item.name} added to cart!`);
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row justify-between items-center mb-10 gap-6">
          <div className="flex items-center gap-4">
            <button
              onClick={() => window.history.back()}
              className="p-2 bg-white rounded-full shadow-sm hover:bg-orange-50 text-gray-600 transition-all border border-gray-100"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-4xl font-bold text-gray-800 font-crimson-text">
                Explore Our Menu
              </h1>
              <p className="text-gray-500">
                Delicious items crafted just for you
              </p>
            </div>
          </div>

          <div className="flex w-full md:w-auto gap-4">
            <div className="relative flex-1 md:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search food..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 outline-none transition-all shadow-sm"
              />
            </div>
          </div>
        </div>

        {/* Categories Bar */}
        <div className="flex gap-4 overflow-x-auto pb-6 scrollbar-hide">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-8 py-3 rounded-full font-bold whitespace-nowrap transition-all shadow-sm ${
                selectedCategory === cat
                  ? "bg-orange-600 text-white shadow-orange-200"
                  : "bg-white text-gray-600 border border-gray-200 hover:border-orange-500"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Menu Grid */}
        {isLoading ? (
          <div className="flex justify-center items-center py-40">
            <Loader2 className="w-12 h-12 text-orange-600 animate-spin" />
          </div>
        ) : error ? (
          <div className="text-center py-20 text-red-500 bg-red-50 rounded-2xl border border-red-100">
            <p className="text-lg font-bold">Error loading menu</p>
            <p>Please try refreshing the page</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {filteredItems?.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-2xl overflow-hidden shadow-lg border border-gray-100 group hover:shadow-2xl transition-all duration-300 flex flex-col"
              >
                <div className="relative h-56 overflow-hidden">
                  <img
                    src={
                      item.image_url ||
                      "https://via.placeholder.com/400x300?text=Food"
                    }
                    alt={item.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute top-4 right-4 bg-white/90 backdrop-blur px-3 py-1 rounded-lg text-orange-600 font-bold shadow-md">
                    ${item.price}
                  </div>
                  <div className="absolute bottom-4 left-4">
                    <span className="bg-orange-600 text-white text-[10px] px-2 py-1 rounded-full uppercase font-bold tracking-wider">
                      {item.category}
                    </span>
                  </div>
                </div>

                <div className="p-6 flex flex-col flex-1">
                  <h3 className="text-xl font-bold text-gray-800 mb-2 group-hover:text-orange-600 transition-colors">
                    {item.name}
                  </h3>
                  <p className="text-gray-500 text-sm line-clamp-2 mb-6 flex-1">
                    {item.description}
                  </p>

                  <button
                    onClick={() => handleAddToCart(item)}
                    className="w-full py-3 bg-orange-50 hover:bg-orange-600 text-orange-600 hover:text-white border border-orange-200 rounded-xl font-bold transition-all flex items-center justify-center gap-2 group/btn"
                  >
                    <ShoppingCart className="w-5 h-5 group-hover/btn:scale-110 transition-transform" />
                    Add to Cart
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {!isLoading && filteredItems?.length === 0 && (
          <div className="text-center py-20 bg-white rounded-2xl border border-gray-100 shadow-sm">
            <div className="w-20 h-20 bg-orange-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <Search className="w-10 h-10 text-orange-600" />
            </div>
            <h3 className="text-2xl font-bold text-gray-800 mb-2">
              No items found
            </h3>
            <p className="text-gray-500">
              Try adjusting your search or filters
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
