"use client";

import React, { useState, useEffect } from "react";
import Navbar from "../../components/Navbar";
import { useAuth } from "../../context/AuthContext";
import { useQuery } from "@tanstack/react-query";
import {
  User,
  Mail,
  Calendar,
  Package,
  ArrowRight,
  Loader2,
  LogOut,
  Clock,
  MapPin,
} from "lucide-react";

export default function ProfilePage() {
  const [animate, setAnimate] = useState(false);
  const { user, logout } = useAuth();

  useEffect(() => {
    setAnimate(true);
  }, []);

  const { data: ordersData, isLoading } = useQuery({
    queryKey: ["my_orders", user?.id],
    queryFn: async () => {
      if (!user) return { orders: [] };
      const res = await fetch(`/api/orders?userId=${user.id}`);
      if (!res.ok) throw new Error("Failed to fetch orders");
      return res.json();
    },
    enabled: !!user,
  });

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-orange-50 to-gray-50 flex flex-col items-center justify-center p-4">
        <div className="bg-white p-12 rounded-3xl shadow-2xl text-center max-w-md w-full border border-gray-100">
          <div className="w-20 h-20 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <User className="w-10 h-10 text-orange-600" />
          </div>
          <h2 className="text-3xl font-black text-gray-800 mb-4 font-crimson-text">
            Login Required
          </h2>
          <p className="text-gray-500 mb-8">
            Please sign in to view your profile
          </p>
          <a
            href="/login?role=customer"
            className="block w-full py-4 bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700 text-white font-black rounded-xl shadow-xl shadow-orange-200 transition-all transform hover:scale-105"
          >
            Sign In
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-orange-50 to-gray-50 pb-20">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* User Profile Info */}
          <div
            className={`lg:col-span-1 space-y-6 ${animate ? "animate-slide-in-left" : "opacity-0"}`}
          >
            <div className="bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden">
              <div className="bg-gradient-to-r from-orange-600 to-red-600 h-32 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-orange-400/20 to-transparent" />
                <div className="absolute -bottom-12 left-1/2 -translate-x-1/2 w-28 h-28 bg-white rounded-3xl shadow-2xl flex items-center justify-center p-1.5 border-4 border-white">
                  <div className="w-full h-full bg-gradient-to-br from-orange-100 to-red-100 rounded-2xl flex items-center justify-center">
                    <User className="w-12 h-12 text-orange-600" />
                  </div>
                </div>
              </div>
              <div className="pt-20 pb-10 px-8 text-center">
                <h2 className="text-3xl font-black text-gray-800 mb-2 font-crimson-text">
                  {user.name}
                </h2>
                <p className="text-gray-500 mb-8 flex items-center justify-center gap-2 text-lg">
                  <Mail className="w-5 h-5" /> {user.email}
                </p>
                <div className="flex justify-center gap-8 py-6 border-t border-b border-gray-100 mb-8">
                  <div className="text-center">
                    <p className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-orange-600 to-red-600">
                      {ordersData?.orders?.length || 0}
                    </p>
                    <p className="text-xs text-gray-500 font-bold uppercase tracking-widest mt-1">
                      Orders
                    </p>
                  </div>
                  <div className="text-center border-l-2 border-gray-100 pl-8">
                    <p className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-green-600 to-emerald-600">
                      Active
                    </p>
                    <p className="text-xs text-gray-500 font-bold uppercase tracking-widest mt-1">
                      Status
                    </p>
                  </div>
                </div>
                <button
                  onClick={logout}
                  className="w-full py-4 bg-red-50 text-red-600 font-black rounded-xl hover:bg-red-600 hover:text-white transition-all flex items-center justify-center gap-3 text-lg shadow-lg hover:shadow-xl transform hover:scale-105"
                >
                  <LogOut className="w-5 h-5" /> Sign Out
                </button>
              </div>
            </div>

            <div className="bg-white p-8 rounded-3xl shadow-xl border border-gray-100">
              <h3 className="text-2xl font-black text-gray-800 mb-6 flex items-center gap-3 font-crimson-text">
                <Calendar className="w-6 h-6 text-orange-600" /> Account Details
              </h3>
              <div className="space-y-2">
                <div className="flex justify-between items-center py-4 border-b border-gray-100">
                  <span className="text-gray-600 font-bold">Member Since</span>
                  <span className="font-black text-gray-800">April 2026</span>
                </div>
                <div className="flex justify-between items-center py-4 border-b border-gray-100">
                  <span className="text-gray-600 font-bold">
                    Preferred Language
                  </span>
                  <span className="font-black text-gray-800">English</span>
                </div>
                <div className="flex justify-between items-center py-4">
                  <span className="text-gray-600 font-bold">
                    Default Payment
                  </span>
                  <span className="font-black text-transparent bg-clip-text bg-gradient-to-r from-orange-600 to-red-600">
                    COD
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Order History */}
          <div
            className={`lg:col-span-2 space-y-6 ${animate ? "animate-slide-in-right" : "opacity-0"}`}
          >
            <h3 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-orange-600 to-red-600 font-crimson-text mb-6">
              Your Order History
            </h3>

            {isLoading ? (
              <div className="flex justify-center py-40">
                <Loader2 className="w-12 h-12 text-orange-600 animate-spin" />
              </div>
            ) : ordersData?.orders?.length === 0 ? (
              <div className="bg-white p-16 rounded-3xl shadow-2xl text-center border border-gray-100">
                <div className="w-24 h-24 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-8">
                  <Package className="w-12 h-12 text-orange-600" />
                </div>
                <h4 className="text-2xl font-black text-gray-800 mb-3 font-crimson-text">
                  No orders found
                </h4>
                <p className="text-gray-500 mb-10 text-lg">
                  You haven't placed any orders yet. Start your first meal
                  today!
                </p>
                <a
                  href="/menu"
                  className="inline-block px-12 py-5 bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700 text-white font-black rounded-2xl shadow-xl shadow-orange-200 transition-all transform hover:scale-105 text-lg"
                >
                  Go to Menu
                </a>
              </div>
            ) : (
              <div className="space-y-6">
                {ordersData?.orders?.map((order) => (
                  <div
                    key={order.id}
                    className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden hover:shadow-2xl transition-all group"
                  >
                    <div className="p-8 flex flex-col sm:flex-row justify-between gap-6 bg-gradient-to-r from-orange-50/50 to-red-50/50">
                      <div className="space-y-4 flex-1">
                        <div className="flex items-center justify-between sm:justify-start gap-4">
                          <h4 className="text-2xl font-black text-gray-800 font-crimson-text">
                            Order #{order.id}
                          </h4>
                          <span
                            className={`px-5 py-2 rounded-xl text-xs font-black uppercase tracking-widest shadow-lg ${
                              order.status === "completed"
                                ? "bg-gradient-to-r from-green-500 to-emerald-600 text-white"
                                : "bg-gradient-to-r from-orange-500 to-red-600 text-white"
                            }`}
                          >
                            {order.status}
                          </span>
                        </div>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <p className="text-gray-600 flex items-center gap-2 font-bold">
                            <Clock className="w-5 h-5 text-orange-600" />
                            {new Date(order.created_at).toLocaleDateString()}
                          </p>
                          <p className="text-gray-600 flex items-center gap-2 font-bold">
                            <MapPin className="w-5 h-5 text-orange-600" />
                            {order.delivery_details?.city || "No city"}
                          </p>
                        </div>
                        <div className="flex -space-x-4 overflow-hidden pt-3">
                          {order.items?.slice(0, 4).map((item, idx) => (
                            <img
                              key={idx}
                              src={item.image_url}
                              className="inline-block h-12 w-12 rounded-full ring-4 ring-white object-cover shadow-md"
                              alt={item.name}
                            />
                          ))}
                          {order.items?.length > 4 && (
                            <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-orange-500 to-red-600 text-sm font-black text-white ring-4 ring-white shadow-md">
                              +{order.items.length - 4}
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="text-center sm:text-right flex flex-col justify-between items-center sm:items-end gap-6">
                        <div>
                          <p className="text-xs text-gray-500 font-bold uppercase tracking-widest mb-2">
                            Total Amount
                          </p>
                          <p className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-orange-600 to-red-600 font-crimson-text">
                            ${order.total_amount}
                          </p>
                        </div>
                        <a
                          href={`/receipt/${order.id}`}
                          className="px-8 py-4 bg-gradient-to-r from-gray-800 to-gray-900 hover:from-orange-600 hover:to-red-600 text-white rounded-xl font-black flex items-center gap-3 transition-all shadow-xl transform hover:scale-105"
                        >
                          View Details <ArrowRight className="w-5 h-5" />
                        </a>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
