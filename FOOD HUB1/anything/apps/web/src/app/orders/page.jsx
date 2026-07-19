"use client";

import React, { useEffect } from "react";
import Navbar from "../../components/Navbar";
import { useAuth } from "../../context/AuthContext";
import { useQuery } from "@tanstack/react-query";
import {
  Package,
  Clock,
  CheckCircle,
  ArrowLeft,
  Loader2,
  ShoppingBag,
} from "lucide-react";

export default function OrdersPage() {
  const { user, loading } = useAuth();

  // Redirect if not authenticated or if admin
  useEffect(() => {
    if (!loading) {
      if (!user) {
        window.location.href = "/login?role=customer";
        return;
      }
      if (user.role === "admin") {
        window.location.href = "/admin/orders";
        return;
      }
    }
  }, [user, loading]);

  const { data, isLoading, error } = useQuery({
    queryKey: ["customer_orders", user?.id],
    queryFn: async () => {
      if (!user?.id) return { orders: [] };
      const res = await fetch(`/api/orders?userId=${user.id}`);
      if (!res.ok) throw new Error("Failed to fetch orders");
      return res.json();
    },
    enabled: !!user?.id && user?.role !== "admin",
  });

  // Show loading while checking auth
  if (loading || !user || user.role === "admin") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-12 h-12 text-orange-600 animate-spin" />
      </div>
    );
  }

  const orders = data?.orders || [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-orange-50 to-gray-50">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex items-center gap-4 mb-10">
          <button
            onClick={() => window.history.back()}
            className="p-3 bg-white rounded-xl shadow-sm hover:bg-orange-50 text-gray-600 border border-gray-100 transition-all"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <div>
            <h1 className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-orange-600 to-red-600 font-crimson-text">
              My Orders
            </h1>
            <p className="text-gray-600 text-lg mt-2">
              Track your order history and status
            </p>
          </div>
        </div>

        {isLoading ? (
          <div className="flex justify-center items-center py-40">
            <Loader2 className="w-12 h-12 text-orange-600 animate-spin" />
          </div>
        ) : error ? (
          <div className="text-center py-20 bg-white rounded-3xl border border-red-100 shadow-xl">
            <p className="text-lg font-bold text-red-600 mb-2">
              Error loading orders
            </p>
            <p className="text-gray-500">Please try refreshing the page</p>
          </div>
        ) : orders.length === 0 ? (
          <div className="text-center py-32 bg-white rounded-3xl border border-gray-100 shadow-xl">
            <div className="w-24 h-24 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <ShoppingBag className="w-12 h-12 text-orange-600" />
            </div>
            <h2 className="text-3xl font-black text-gray-800 mb-4 font-crimson-text">
              No Orders Yet
            </h2>
            <p className="text-gray-500 mb-8 text-lg max-w-md mx-auto">
              You haven't placed any orders yet. Start exploring our delicious
              menu!
            </p>
            <a
              href="/menu"
              className="inline-block px-12 py-5 bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700 text-white font-black rounded-2xl shadow-xl shadow-orange-200 transition-all text-lg transform hover:scale-105"
            >
              Browse Menu
            </a>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => (
              <div
                key={order.id}
                className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden hover:shadow-2xl transition-all"
              >
                {/* Order Header */}
                <div className="p-8 border-b border-gray-100 bg-gradient-to-r from-orange-50 to-red-50">
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                      <div className="flex items-center gap-3 mb-3">
                        <Package className="w-6 h-6 text-orange-600" />
                        <h3 className="text-2xl font-black text-gray-800">
                          Order #{order.id}
                        </h3>
                      </div>
                      <div className="flex items-center gap-2 text-gray-500">
                        <Clock className="w-4 h-4" />
                        <span className="text-sm font-medium">
                          {new Date(order.created_at).toLocaleDateString(
                            "en-US",
                            {
                              year: "numeric",
                              month: "long",
                              day: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            },
                          )}
                        </span>
                      </div>
                    </div>
                    <div className="flex flex-col items-start md:items-end gap-3">
                      <span
                        className={`px-6 py-3 rounded-xl text-sm font-black uppercase tracking-wider shadow-lg ${
                          order.status === "completed"
                            ? "bg-gradient-to-r from-green-500 to-emerald-600 text-white"
                            : "bg-gradient-to-r from-orange-500 to-red-600 text-white"
                        }`}
                      >
                        {order.status === "completed" ? (
                          <span className="flex items-center gap-2">
                            <CheckCircle className="w-4 h-4" />
                            Completed
                          </span>
                        ) : (
                          <span className="flex items-center gap-2">
                            <Clock className="w-4 h-4" />
                            Pending
                          </span>
                        )}
                      </span>
                      <div className="text-right">
                        <p className="text-sm text-gray-500 font-bold">
                          Total Amount
                        </p>
                        <p className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-orange-600 to-red-600">
                          ${parseFloat(order.total_amount).toFixed(2)}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Order Items */}
                <div className="p-8">
                  <h4 className="font-black text-gray-800 mb-6 text-xl">
                    Order Items
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {order.items?.map((item, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-4 p-4 bg-gray-50 rounded-2xl border border-gray-100 hover:border-orange-200 transition-all"
                      >
                        <img
                          src={
                            item.image_url || "https://via.placeholder.com/80"
                          }
                          alt={item.name}
                          className="w-20 h-20 rounded-xl object-cover shadow-md"
                        />
                        <div className="flex-1">
                          <h5 className="font-bold text-gray-800 mb-1">
                            {item.name}
                          </h5>
                          <p className="text-sm text-gray-500">
                            Qty:{" "}
                            <span className="font-bold text-orange-600">
                              {item.quantity}
                            </span>
                          </p>
                          <p className="text-sm font-black text-gray-800">
                            ${parseFloat(item.price_at_order).toFixed(2)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Delivery Details */}
                {order.delivery_details && (
                  <div className="p-8 bg-gray-50 border-t border-gray-100">
                    <h4 className="font-black text-gray-800 mb-4 text-xl">
                      Delivery Details
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-gray-600">
                      <div>
                        <p className="text-sm font-bold text-gray-500 mb-1">
                          Street Address
                        </p>
                        <p className="font-bold text-gray-800">
                          {order.delivery_details.street}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm font-bold text-gray-500 mb-1">
                          City
                        </p>
                        <p className="font-bold text-gray-800">
                          {order.delivery_details.city}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm font-bold text-gray-500 mb-1">
                          Phone
                        </p>
                        <p className="font-bold text-gray-800">
                          {order.delivery_details.phone}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* View Receipt Button */}
                <div className="p-8 border-t border-gray-100">
                  <a
                    href={`/receipt/${order.id}`}
                    className="inline-block px-8 py-4 bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700 text-white font-black rounded-xl shadow-lg shadow-orange-200 transition-all transform hover:scale-105"
                  >
                    View Receipt
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
