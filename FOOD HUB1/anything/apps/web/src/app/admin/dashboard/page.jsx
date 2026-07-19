"use client";

import React, { useEffect, useState } from "react";
import AdminSidebar from "../../../components/AdminSidebar";
import { useAuth } from "../../../context/AuthContext";
import { useQuery } from "@tanstack/react-query";
import {
  ShoppingBag,
  Users,
  DollarSign,
  TrendingUp,
  Loader2,
  ArrowUpRight,
  ArrowDownRight,
  Sparkles,
} from "lucide-react";

export default function AdminDashboard() {
  const [animate, setAnimate] = useState(false);
  const { user, loading } = useAuth();

  // Redirect if not admin
  useEffect(() => {
    if (!loading) {
      if (!user) {
        window.location.href = "/login?role=admin";
        return;
      }
      if (user.role !== "admin") {
        window.location.href = "/home";
        return;
      }
    }
  }, [user, loading]);

  useEffect(() => {
    setAnimate(true);
  }, []);

  const { data: ordersData, isLoading: ordersLoading } = useQuery({
    queryKey: ["admin_orders"],
    queryFn: async () => {
      const res = await fetch("/api/orders?isAdmin=true");
      return res.json();
    },
    enabled: user?.role === "admin",
  });

  const { data: usersData, isLoading: usersLoading } = useQuery({
    queryKey: ["admin_users"],
    queryFn: async () => {
      const res = await fetch("/api/users");
      return res.json();
    },
    enabled: user?.role === "admin",
  });

  // Show loading while checking auth
  if (loading || !user || user.role !== "admin") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-12 h-12 text-orange-600 animate-spin" />
      </div>
    );
  }

  const stats = [
    {
      label: "Total Orders",
      value: ordersData?.orders?.length || 0,
      icon: ShoppingBag,
      gradient: "from-blue-500 to-blue-700",
      bgGradient: "from-blue-500/10 to-blue-700/10",
      trend: "+12%",
      isUp: true,
    },
    {
      label: "Total Customers",
      value: usersData?.users?.length || 0,
      icon: Users,
      gradient: "from-green-500 to-emerald-700",
      bgGradient: "from-green-500/10 to-emerald-700/10",
      trend: "+5%",
      isUp: true,
    },
    {
      label: "Total Revenue",
      value: `$${ordersData?.orders?.reduce((sum, o) => sum + parseFloat(o.total_amount), 0).toFixed(2) || "0.00"}`,
      icon: DollarSign,
      gradient: "from-orange-500 to-red-600",
      bgGradient: "from-orange-500/10 to-red-600/10",
      trend: "+18%",
      isUp: true,
    },
    {
      label: "Average Order",
      value: `$${(ordersData?.orders?.length > 0 ? ordersData.orders.reduce((sum, o) => sum + parseFloat(o.total_amount), 0) / ordersData.orders.length : 0).toFixed(2)}`,
      icon: TrendingUp,
      gradient: "from-purple-500 to-pink-600",
      bgGradient: "from-purple-500/10 to-pink-600/10",
      trend: "-2%",
      isUp: false,
    },
  ];

  const recentOrders = ordersData?.orders?.slice(0, 5) || [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-gray-50 flex">
      {/* Floating Background Decorations */}
      <div className="fixed top-20 right-20 w-96 h-96 bg-blue-500/10 rounded-full blur-[120px] animate-pulse-slow pointer-events-none" />
      <div className="fixed bottom-20 left-20 w-96 h-96 bg-purple-500/10 rounded-full blur-[120px] animate-float pointer-events-none" />

      <AdminSidebar />

      <div className="flex-1 ml-64 p-10">
        <header
          className={`mb-12 ${animate ? "animate-fade-in-up" : "opacity-0"}`}
        >
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 bg-gradient-to-br from-orange-500 to-red-600 rounded-2xl shadow-xl animate-float">
              <Sparkles className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-gray-800 via-orange-600 to-gray-800 font-crimson-text">
                Admin Dashboard
              </h1>
              <p className="text-gray-600 mt-2 text-lg font-medium">
                Welcome back! Here's what's happening today.
              </p>
            </div>
          </div>
        </header>

        {/* Stats Grid with Animations */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-8 mb-12">
          {stats.map((stat, i) => (
            <div
              key={i}
              className={`relative bg-white p-8 rounded-3xl shadow-xl border border-gray-100 hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 overflow-hidden ${animate ? "animate-scale-in" : "opacity-0"}`}
              style={{ animationDelay: `${i * 100}ms` }}
            >
              {/* Gradient Background */}
              <div
                className={`absolute inset-0 bg-gradient-to-br ${stat.bgGradient} opacity-50`}
              />

              {/* Content */}
              <div className="relative z-10">
                <div className="flex justify-between items-start mb-6">
                  <div
                    className={`p-4 rounded-2xl shadow-lg bg-gradient-to-br ${stat.gradient} animate-float`}
                    style={{ animationDelay: `${i * 0.5}s` }}
                  >
                    <stat.icon className="text-white w-7 h-7" />
                  </div>
                  <div
                    className={`flex items-center text-sm font-black px-3 py-1 rounded-full ${stat.isUp ? "bg-green-100 text-green-600" : "bg-red-100 text-red-600"}`}
                  >
                    {stat.trend}{" "}
                    {stat.isUp ? (
                      <ArrowUpRight size={16} className="ml-1" />
                    ) : (
                      <ArrowDownRight size={16} className="ml-1" />
                    )}
                  </div>
                </div>
                <h3 className="text-gray-500 font-black uppercase tracking-widest text-xs mb-2">
                  {stat.label}
                </h3>
                <p className="text-4xl font-black text-gray-800">
                  {stat.value}
                </p>
              </div>

              {/* Decorative Circle */}
              <div className="absolute -bottom-8 -right-8 w-24 h-24 bg-gradient-to-br from-gray-200/50 to-transparent rounded-full blur-xl" />
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-10">
          {/* Recent Orders Table */}
          <div
            className={`bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden ${animate ? "animate-slide-in-left" : "opacity-0"}`}
          >
            <div className="p-8 border-b border-gray-100 flex justify-between items-center bg-gradient-to-r from-blue-50 to-purple-50">
              <div>
                <h3 className="text-2xl font-black text-gray-800 font-crimson-text">
                  Recent Orders
                </h3>
                <p className="text-gray-500 text-sm mt-1">
                  Latest customer orders
                </p>
              </div>
              <a
                href="/admin/orders"
                className="px-6 py-3 bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700 text-white font-bold rounded-xl shadow-lg hover:shadow-xl transition-all transform hover:scale-105 text-sm"
              >
                View All
              </a>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-gradient-to-r from-gray-50 to-gray-100 text-gray-600 text-xs font-black uppercase tracking-widest">
                  <tr>
                    <th className="px-8 py-5">Order ID</th>
                    <th className="px-8 py-5">Customer</th>
                    <th className="px-8 py-5">Total</th>
                    <th className="px-8 py-5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {recentOrders.map((order) => (
                    <tr
                      key={order.id}
                      className="hover:bg-gradient-to-r hover:from-orange-50 hover:to-red-50 transition-all"
                    >
                      <td className="px-8 py-5 font-black text-gray-800">
                        #{order.id}
                      </td>
                      <td className="px-8 py-5 text-gray-700 font-medium">
                        {order.user_name || "Guest"}
                      </td>
                      <td className="px-8 py-5 font-black text-orange-600 text-lg">
                        ${order.total_amount}
                      </td>
                      <td className="px-8 py-5">
                        <span
                          className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider shadow-sm ${
                            order.status === "completed"
                              ? "bg-gradient-to-r from-green-500 to-emerald-600 text-white"
                              : "bg-gradient-to-r from-orange-500 to-red-600 text-white"
                          }`}
                        >
                          {order.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {recentOrders.length === 0 && (
                    <tr>
                      <td
                        colSpan="4"
                        className="px-8 py-20 text-center text-gray-400 font-medium italic"
                      >
                        No recent orders found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Quick Actions with Gradient */}
          <div
            className={`relative bg-gradient-to-br from-gray-900 via-gray-800 to-black rounded-3xl shadow-2xl p-10 text-white overflow-hidden ${animate ? "animate-slide-in-right" : "opacity-0"}`}
          >
            {/* Animated Background Decorations */}
            <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-br from-orange-600/20 to-red-600/20 rounded-full blur-[100px] animate-pulse-slow" />
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-gradient-to-br from-blue-600/20 to-purple-600/20 rounded-full blur-[100px] animate-float" />

            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-10">
                <div className="p-3 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl shadow-xl animate-float">
                  <Sparkles className="w-6 h-6" />
                </div>
                <h3 className="text-3xl font-black font-crimson-text">
                  Quick Actions
                </h3>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <a
                  href="/admin/food"
                  className="group p-8 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/30 rounded-2xl transition-all transform hover:scale-105 hover:shadow-2xl"
                >
                  <div className="w-14 h-14 bg-gradient-to-br from-orange-600 to-red-600 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform shadow-xl">
                    <ShoppingBag size={24} />
                  </div>
                  <p className="font-black text-lg">Add Food Item</p>
                  <p className="text-gray-400 text-sm mt-2">
                    Manage menu items
                  </p>
                </a>
                <a
                  href="/admin/users"
                  className="group p-8 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/30 rounded-2xl transition-all transform hover:scale-105 hover:shadow-2xl"
                >
                  <div className="w-14 h-14 bg-gradient-to-br from-blue-600 to-cyan-600 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform shadow-xl">
                    <Users size={24} />
                  </div>
                  <p className="font-black text-lg">Manage Users</p>
                  <p className="text-gray-400 text-sm mt-2">
                    Customer database
                  </p>
                </a>
                <a
                  href="/home"
                  target="_blank"
                  className="group p-8 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/30 rounded-2xl transition-all transform hover:scale-105 hover:shadow-2xl"
                >
                  <div className="w-14 h-14 bg-gradient-to-br from-green-600 to-emerald-600 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform shadow-xl">
                    <ArrowUpRight size={24} />
                  </div>
                  <p className="font-black text-lg">Preview Site</p>
                  <p className="text-gray-400 text-sm mt-2">
                    View customer site
                  </p>
                </a>
                <div className="p-8 bg-gradient-to-br from-orange-600 to-red-600 rounded-2xl shadow-2xl flex flex-col justify-end relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-br from-yellow-400/20 to-transparent animate-pulse-slow" />
                  <div className="relative z-10">
                    <p className="text-orange-100 font-black text-xs uppercase tracking-widest mb-2">
                      System Status
                    </p>
                    <p className="text-2xl font-black">All Online ✓</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
