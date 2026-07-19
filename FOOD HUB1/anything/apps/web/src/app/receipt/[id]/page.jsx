"use client";

import React, { useEffect, useState } from "react";
import Navbar from "../../../components/Navbar";
import { useQuery } from "@tanstack/react-query";
import {
  CheckCircle2,
  Printer,
  Download,
  ArrowLeft,
  Loader2,
  MapPin,
  Phone,
  Calendar,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";

export default function ReceiptPage({ params }) {
  const { id } = params;
  const [animate, setAnimate] = useState(false);

  useEffect(() => {
    setAnimate(true);
  }, []);

  const { data, isLoading, error } = useQuery({
    queryKey: ["order", id],
    queryFn: async () => {
      const res = await fetch(`/api/orders?isAdmin=true`); // Hack to get order details, normally would be single order endpoint
      const json = await res.json();
      return json.orders.find((o) => o.id === parseInt(id));
    },
  });

  const handlePrint = () => {
    window.print();
  };

  if (isLoading)
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 via-orange-50 to-gray-50">
        <Loader2 className="w-12 h-12 text-orange-600 animate-spin" />
      </div>
    );

  if (!data)
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 via-orange-50 to-gray-50 text-center p-4">
        <div className="bg-white p-12 rounded-3xl shadow-2xl border border-gray-100 max-w-md">
          <h2 className="text-3xl font-black text-gray-800 mb-6 font-crimson-text">
            Order Not Found
          </h2>
          <p className="text-gray-500 mb-8">
            The order you're looking for doesn't exist.
          </p>
          <a
            href="/home"
            className="inline-block px-8 py-4 bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700 text-white font-black rounded-xl shadow-xl transition-all transform hover:scale-105"
          >
            Back to Home
          </a>
        </div>
      </div>
    );

  const delivery = data.delivery_details;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-orange-50 to-gray-50 pb-20">
      <div className="print:hidden">
        <Navbar />
      </div>

      <div
        className={`max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 ${animate ? "animate-fade-in-up" : "opacity-0"}`}
      >
        <div className="flex items-center justify-between mb-10 print:hidden">
          <button
            onClick={() => (window.location.href = "/home")}
            className="flex items-center gap-2 px-6 py-3 bg-white rounded-xl shadow-lg border border-gray-100 text-gray-700 hover:text-orange-600 hover:border-orange-200 font-bold transition-all"
          >
            <ArrowLeft className="w-5 h-5" /> Back to Home
          </button>
          <button
            onClick={handlePrint}
            className="flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700 text-white rounded-xl font-black shadow-xl shadow-orange-200 transition-all transform hover:scale-105"
          >
            <Printer className="w-5 h-5" /> Print Receipt
          </button>
        </div>

        {/* Receipt Container */}
        <div
          className="bg-white rounded-[40px] shadow-2xl overflow-hidden border border-gray-100"
          id="receipt-content"
        >
          <div className="bg-gradient-to-r from-orange-600 via-red-600 to-orange-600 p-16 text-center text-white relative overflow-hidden">
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10" />
            <div className="absolute top-10 right-10 w-40 h-40 bg-white/10 rounded-full blur-3xl" />
            <div className="absolute bottom-10 left-10 w-40 h-40 bg-yellow-400/10 rounded-full blur-3xl" />
            <div className="relative z-10">
              <div className="w-24 h-24 bg-white/20 backdrop-blur-xl rounded-full flex items-center justify-center mx-auto mb-8 border-4 border-white/40">
                <CheckCircle2 className="w-12 h-12 text-white drop-shadow-2xl" />
              </div>
              <div className="inline-flex items-center gap-2 px-6 py-2 bg-white/20 backdrop-blur-xl border border-white/30 rounded-full text-white font-bold text-sm uppercase tracking-wider mb-6">
                <Sparkles className="w-4 h-4" />
                Order Successfully Placed
                <Sparkles className="w-4 h-4" />
              </div>
              <h1 className="text-5xl font-black mb-4 font-crimson-text drop-shadow-2xl">
                Order Confirmed!
              </h1>
              <p className="text-orange-100 text-xl max-w-md mx-auto leading-relaxed">
                Thank you for choosing Samarth & Bhapkar Food HUB
              </p>
            </div>
          </div>

          <div className="p-12 space-y-12">
            {/* Order Info Bar */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 pb-10 border-b-2 border-dashed border-gray-200">
              <div className="text-center md:text-left">
                <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-2">
                  Order ID
                </p>
                <p className="font-black text-gray-800 text-2xl">#{data.id}</p>
              </div>
              <div className="text-center md:text-left">
                <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-2">
                  Date
                </p>
                <p className="font-black text-gray-800 text-lg">
                  {new Date(data.created_at).toLocaleDateString()}
                </p>
              </div>
              <div className="text-center md:text-left">
                <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-2">
                  Status
                </p>
                <span className="inline-block px-5 py-2 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl text-xs font-black uppercase shadow-lg">
                  {data.status}
                </span>
              </div>
              <div className="text-center md:text-left">
                <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-2">
                  Total Paid
                </p>
                <p className="font-black text-transparent bg-clip-text bg-gradient-to-r from-orange-600 to-red-600 text-2xl">
                  ${data.total_amount}
                </p>
              </div>
            </div>

            {/* Delivery & Customer Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              <div className="space-y-4">
                <h3 className="text-2xl font-black text-gray-800 flex items-center gap-3 font-crimson-text">
                  <div className="p-2 bg-orange-100 rounded-xl">
                    <MapPin className="w-6 h-6 text-orange-600" />
                  </div>
                  Delivery Address
                </h3>
                <div className="text-gray-600 bg-gradient-to-br from-gray-50 to-orange-50 p-8 rounded-3xl border-2 border-gray-100 shadow-lg">
                  <p className="font-black text-gray-800 mb-3 text-lg">
                    {data.user_name || "Guest"}
                  </p>
                  <p className="mb-1 font-medium">{delivery?.street}</p>
                  <p className="mb-4 font-medium">{delivery?.city}</p>
                  <p className="flex items-center gap-3 mt-4 text-sm font-bold bg-white px-4 py-3 rounded-xl border border-gray-200">
                    <Phone className="w-5 h-5 text-orange-600" />{" "}
                    {delivery?.phone}
                  </p>
                </div>
              </div>
              <div className="space-y-4">
                <h3 className="text-2xl font-black text-gray-800 flex items-center gap-3 font-crimson-text">
                  <div className="p-2 bg-orange-100 rounded-xl">
                    <Calendar className="w-6 h-6 text-orange-600" />
                  </div>
                  Payment Info
                </h3>
                <div className="text-gray-600 bg-gradient-to-br from-gray-50 to-orange-50 p-8 rounded-3xl border-2 border-gray-100 shadow-lg">
                  <p className="font-black text-gray-800 mb-3 text-lg">
                    Method: Cash on Delivery
                  </p>
                  <p className="mb-2 font-medium">
                    Paid Amount:{" "}
                    <span className="font-black text-orange-600">
                      ${data.total_amount}
                    </span>
                  </p>
                  <p className="text-sm mt-4 italic bg-white px-4 py-3 rounded-xl border border-gray-200">
                    Payment collected upon delivery
                  </p>
                </div>
              </div>
            </div>

            {/* Items List */}
            <div className="space-y-6">
              <h3 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-orange-600 to-red-600 pb-4 border-b-4 border-orange-600 inline-block font-crimson-text">
                Order Summary
              </h3>
              <div className="space-y-4">
                {data.items?.map((item) => (
                  <div
                    key={item.id}
                    className="flex justify-between items-center py-4 px-6 bg-gray-50 rounded-2xl border border-gray-100 hover:border-orange-200 transition-all"
                  >
                    <div className="flex items-center gap-6">
                      <div className="w-16 h-16 bg-white rounded-2xl overflow-hidden shadow-md border-2 border-gray-100">
                        <img
                          src={item.image_url}
                          className="w-full h-full object-cover"
                          alt={item.name}
                        />
                      </div>
                      <div>
                        <p className="font-black text-gray-800 text-lg">
                          {item.name}
                        </p>
                        <p className="text-sm text-gray-500 font-bold">
                          Qty: {item.quantity} × ${item.price_at_order}
                        </p>
                      </div>
                    </div>
                    <p className="font-black text-gray-800 text-xl">
                      ${(item.quantity * item.price_at_order).toFixed(2)}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Total Section */}
            <div className="pt-8 border-t-2 border-gray-200 space-y-4 bg-gradient-to-br from-orange-50 to-red-50 p-8 rounded-3xl">
              <div className="flex justify-between text-gray-600 font-bold text-lg">
                <span>Subtotal</span>
                <span>${data.total_amount}</span>
              </div>
              <div className="flex justify-between text-gray-600 font-bold text-lg">
                <span>Delivery</span>
                <span className="text-green-600 font-black">FREE</span>
              </div>
              <div className="flex justify-between items-center pt-6 border-t-2 border-gray-200">
                <span className="text-3xl font-black text-gray-800 font-crimson-text">
                  Grand Total
                </span>
                <span className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-orange-600 to-red-600 font-crimson-text">
                  ${data.total_amount}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-r from-gray-900 to-black p-10 text-center">
            <p className="text-gray-400 text-lg mb-3 italic">
              Thank you for dining with us!
            </p>
            <p className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-red-400 font-black text-2xl font-crimson-text">
              Samarth & Bhapkar Food HUB
            </p>
            <p className="text-gray-500 text-sm mt-4">
              © 2026 All rights reserved
            </p>
          </div>
        </div>
      </div>

      <style jsx global>{`
        @media print {
          body { background: white; }
          .min-h-screen { background: white; }
          #receipt-content { box-shadow: none; border: 1px solid #eee; }
        }
      `}</style>
    </div>
  );
}
