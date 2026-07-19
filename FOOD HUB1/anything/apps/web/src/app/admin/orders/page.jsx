"use client";

import React, { useEffect } from "react";
import AdminSidebar from "../../../components/AdminSidebar";
import { useAuth } from "../../../context/AuthContext";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  ClipboardList,
  Clock,
  MapPin,
  Phone,
  User,
  Loader2,
  CheckCircle2,
} from "lucide-react";
import { toast } from "sonner";

export default function AdminOrders() {
  const queryClient = useQueryClient();
  const { user, loading } = useAuth();

  // Redirect if not admin
  useEffect(() => {
    if (!loading) {
      if (!user) {
        window.location.href = "/login?role=admin";
        return;
      }
      if (user.role !== "admin") {
        window.location.href = "/orders";
        return;
      }
    }
  }, [user, loading]);

  const { data, isLoading } = useQuery({
    queryKey: ["admin_orders_full"],
    queryFn: async () => {
      const res = await fetch("/api/orders?isAdmin=true");
      return res.json();
    },
    enabled: user?.role === "admin",
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }) => {
      const res = await fetch(`/api/orders/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["admin_orders_full"]);
      toast.success("Order status updated");
    },
  });

  // Show loading while checking auth
  if (loading || !user || user.role !== "admin") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-12 h-12 text-orange-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <AdminSidebar />
      <div className="flex-1 ml-64 p-10">
        <header className="mb-12">
          <h1 className="text-4xl font-black text-gray-800 font-crimson-text">
            Order Management
          </h1>
          <p className="text-gray-500 mt-2">
            Track and manage customer orders in real-time.
          </p>
        </header>

        {isLoading ? (
          <div className="flex justify-center py-40">
            <Loader2 className="w-12 h-12 text-orange-600 animate-spin" />
          </div>
        ) : (
          <div className="space-y-8">
            {data?.orders?.map((order) => (
              <div
                key={order.id}
                className="bg-white rounded-[32px] shadow-lg border border-gray-100 overflow-hidden group hover:shadow-2xl transition-all duration-300"
              >
                <div className="p-8 flex flex-col xl:flex-row gap-10">
                  {/* Order Header Info */}
                  <div className="xl:w-80 space-y-6">
                    <div className="flex items-center justify-between">
                      <h3 className="text-2xl font-black text-gray-800">
                        Order #{order.id}
                      </h3>
                      <span
                        className={`px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                          order.status === "completed"
                            ? "bg-green-100 text-green-700"
                            : "bg-orange-100 text-orange-700"
                        }`}
                      >
                        {order.status}
                      </span>
                    </div>
                    <div className="space-y-3">
                      <p className="flex items-center gap-3 text-gray-500 font-bold text-sm">
                        <Clock className="w-4 h-4 text-orange-600" />{" "}
                        {new Date(order.created_at).toLocaleString()}
                      </p>
                      <p className="flex items-center gap-3 text-gray-800 font-bold text-sm">
                        <User className="w-4 h-4 text-orange-600" />{" "}
                        {order.user_name || "Guest User"}
                      </p>
                      <p className="flex items-center gap-3 text-gray-500 text-sm">
                        <Phone className="w-4 h-4 text-orange-600" />{" "}
                        {order.delivery_details?.phone || "No phone"}
                      </p>
                      <p className="flex items-start gap-3 text-gray-500 text-sm leading-relaxed">
                        <MapPin className="w-4 h-4 text-orange-600 mt-1" />
                        {order.delivery_details?.street},{" "}
                        {order.delivery_details?.city}
                      </p>
                    </div>
                    <div className="pt-6 border-t border-gray-50">
                      <p className="text-xs font-black uppercase tracking-widest text-gray-400 mb-2">
                        Change Status
                      </p>
                      <div className="flex gap-2">
                        <button
                          onClick={() =>
                            updateStatusMutation.mutate({
                              id: order.id,
                              status: "pending",
                            })
                          }
                          className={`flex-1 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
                            order.status === "pending"
                              ? "bg-orange-600 text-white shadow-lg"
                              : "bg-gray-100 text-gray-400 hover:bg-gray-200"
                          }`}
                        >
                          Pending
                        </button>
                        <button
                          onClick={() =>
                            updateStatusMutation.mutate({
                              id: order.id,
                              status: "completed",
                            })
                          }
                          className={`flex-1 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
                            order.status === "completed"
                              ? "bg-green-600 text-white shadow-lg"
                              : "bg-gray-100 text-gray-400 hover:bg-gray-200"
                          }`}
                        >
                          Completed
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Items List */}
                  <div className="flex-1 bg-gray-50 rounded-[24px] p-8">
                    <h4 className="text-sm font-black uppercase tracking-widest text-gray-400 mb-6 flex items-center gap-2">
                      <ClipboardList size={16} className="text-orange-600" />{" "}
                      Items List ({order.items?.length})
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {order.items?.map((item, idx) => (
                        <div
                          key={idx}
                          className="bg-white p-4 rounded-2xl flex items-center gap-4 shadow-sm"
                        >
                          <img
                            src={item.image_url}
                            className="w-12 h-12 rounded-xl object-cover"
                            alt=""
                          />
                          <div className="flex-1 min-w-0">
                            <p className="font-bold text-gray-800 truncate">
                              {item.name}
                            </p>
                            <p className="text-xs text-gray-400">
                              {item.quantity} x ${item.price_at_order}
                            </p>
                          </div>
                          <p className="font-black text-gray-800">
                            ${(item.quantity * item.price_at_order).toFixed(2)}
                          </p>
                        </div>
                      ))}
                    </div>
                    <div className="mt-8 pt-8 border-t border-gray-200 flex justify-between items-center">
                      <span className="text-gray-400 font-bold uppercase tracking-widest text-xs">
                        Total Amount
                      </span>
                      <span className="text-3xl font-black text-orange-600 font-crimson-text">
                        ${order.total_amount}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {data?.orders?.length === 0 && (
              <div className="bg-white rounded-[32px] p-20 text-center shadow-lg border border-gray-100">
                <CheckCircle2 className="w-20 h-20 text-gray-100 mx-auto mb-6" />
                <h3 className="text-2xl font-bold text-gray-800">
                  No orders yet
                </h3>
                <p className="text-gray-500">
                  Wait for customers to start ordering!
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
