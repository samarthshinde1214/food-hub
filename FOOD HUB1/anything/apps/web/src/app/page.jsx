"use client";

import React, { useState, useEffect } from "react";
import { User, ShieldCheck, ChevronRight, Sparkles } from "lucide-react";

export default function SelectionPage() {
  const [animate, setAnimate] = useState(false);

  useEffect(() => {
    setAnimate(true);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-red-50 to-gray-50 flex items-center justify-center p-4 overflow-hidden relative">
      {/* Animated Background Decorations */}
      <div className="absolute top-20 right-20 w-96 h-96 bg-orange-500/20 rounded-full blur-[150px] animate-pulse-slow" />
      <div className="absolute bottom-20 left-20 w-96 h-96 bg-red-500/20 rounded-full blur-[150px] animate-float" />
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-r from-orange-300/10 to-red-300/10 rounded-full blur-[200px]" />

      <div
        className={`max-w-2xl w-full space-y-12 text-center relative z-10 ${animate ? "animate-fade-in-up" : "opacity-0"}`}
      >
        {/* Header */}
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 px-6 py-2 bg-white/80 backdrop-blur-xl border border-orange-200 rounded-full shadow-xl mb-4 animate-scale-in">
            <Sparkles className="w-5 h-5 text-orange-600" />
            <span className="text-orange-600 font-black text-sm uppercase tracking-wider">
              Welcome to Food HUB
            </span>
            <Sparkles className="w-5 h-5 text-orange-600" />
          </div>
          <h1 className="text-6xl md:text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-orange-600 via-red-600 to-orange-600 font-crimson-text drop-shadow-2xl leading-tight">
            Samarth & Bhapkar
          </h1>
          <p className="text-2xl text-gray-700 font-bold drop-shadow-lg">
            Choose your portal to continue
          </p>
        </div>

        {/* Portal Cards */}
        <div className="grid gap-8">
          <a
            href="/login?role=customer"
            className="group relative p-10 bg-white/90 backdrop-blur-xl rounded-3xl shadow-2xl border-4 border-transparent hover:border-orange-500 transition-all duration-500 transform hover:scale-105 hover:shadow-orange-500/30 overflow-hidden"
            style={{ animationDelay: "200ms" }}
          >
            {/* Gradient Background */}
            <div className="absolute inset-0 bg-gradient-to-br from-orange-500/10 to-red-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

            {/* Floating Icon */}
            <div className="absolute -top-6 -right-6 w-32 h-32 bg-gradient-to-br from-orange-400/20 to-red-400/20 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700" />

            <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
              <div className="w-24 h-24 bg-gradient-to-br from-orange-500 to-red-600 rounded-3xl flex items-center justify-center shadow-2xl shadow-orange-600/50 group-hover:scale-110 group-hover:rotate-6 transition-all duration-500 animate-float">
                <User className="text-white w-12 h-12" />
              </div>
              <div className="flex-1 text-center md:text-left">
                <h2 className="text-3xl font-black text-gray-800 mb-3 group-hover:text-orange-600 transition-colors">
                  Customer Portal
                </h2>
                <p className="text-gray-600 text-lg leading-relaxed">
                  Order fresh food, track orders and manage your profile
                </p>
              </div>
              <div className="flex items-center gap-2 text-orange-600 font-black text-lg group-hover:gap-4 transition-all">
                Login{" "}
                <ChevronRight className="w-6 h-6 group-hover:translate-x-2 transition-transform" />
              </div>
            </div>
          </a>

          <a
            href="/login?role=admin"
            className="group relative p-10 bg-white/90 backdrop-blur-xl rounded-3xl shadow-2xl border-4 border-transparent hover:border-gray-800 transition-all duration-500 transform hover:scale-105 hover:shadow-gray-800/30 overflow-hidden"
            style={{ animationDelay: "400ms" }}
          >
            {/* Gradient Background */}
            <div className="absolute inset-0 bg-gradient-to-br from-gray-800/10 to-gray-900/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

            {/* Floating Icon */}
            <div className="absolute -top-6 -right-6 w-32 h-32 bg-gradient-to-br from-gray-400/20 to-gray-600/20 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700" />

            <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
              <div
                className="w-24 h-24 bg-gradient-to-br from-gray-800 to-black rounded-3xl flex items-center justify-center shadow-2xl shadow-gray-800/50 group-hover:scale-110 group-hover:rotate-6 transition-all duration-500 animate-float"
                style={{ animationDelay: "0.5s" }}
              >
                <ShieldCheck className="text-white w-12 h-12" />
              </div>
              <div className="flex-1 text-center md:text-left">
                <h2 className="text-3xl font-black text-gray-800 mb-3 group-hover:text-gray-900 transition-colors">
                  Admin Dashboard
                </h2>
                <p className="text-gray-600 text-lg leading-relaxed">
                  Manage menu items, orders, and customer database
                </p>
              </div>
              <div className="flex items-center gap-2 text-gray-800 font-black text-lg group-hover:gap-4 transition-all">
                Login{" "}
                <ChevronRight className="w-6 h-6 group-hover:translate-x-2 transition-transform" />
              </div>
            </div>
          </a>
        </div>

        {/* Footer */}
        <div className="pt-8">
          <p className="text-sm text-gray-500 font-medium">
            © 2026 Samarth & Bhapkar Food HUB. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  );
}
