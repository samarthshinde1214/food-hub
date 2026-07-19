"use client";

import React from "react";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import {
  Home,
  UtensilsCrossed,
  ClipboardList,
  User,
  LogOut,
  ShoppingCart,
} from "lucide-react";

export default function Navbar() {
  const { user, logout } = useAuth();
  const { itemCount } = useCart();

  const navItems = [
    { name: "Home", path: "/home", icon: Home },
    { name: "Menu", path: "/menu", icon: UtensilsCrossed },
    { name: "Orders", path: "/orders", icon: ClipboardList },
    { name: "Profile", path: "/profile", icon: User },
  ];

  return (
    <nav className="bg-white shadow-lg sticky top-0 z-50 border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20">
          <div className="flex items-center">
            <a href="/home" className="flex-shrink-0 flex items-center gap-3">
              <div className="bg-gradient-to-br from-orange-600 to-red-600 p-2.5 rounded-xl shadow-lg shadow-orange-600/30">
                <UtensilsCrossed className="text-white w-6 h-6" />
              </div>
              <span className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-orange-600 to-red-600 hidden sm:block font-crimson-text">
                Samarth & Bhapkar Food HUB
              </span>
            </a>
          </div>

          <div className="flex items-center space-x-2 sm:space-x-6">
            <div className="hidden md:flex items-center space-x-2">
              {navItems.map((item) => (
                <a
                  key={item.name}
                  href={item.path}
                  className="text-gray-600 hover:text-orange-600 flex items-center gap-2 font-bold transition-all py-2 px-4 rounded-xl hover:bg-orange-50"
                >
                  <item.icon className="w-5 h-5" />
                  {item.name}
                </a>
              ))}
            </div>

            <a
              href="/cart"
              className="relative p-3 rounded-xl bg-orange-50 hover:bg-orange-100 text-orange-600 transition-all group"
            >
              <ShoppingCart className="w-6 h-6" />
              {itemCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-gradient-to-r from-red-600 to-orange-600 text-white text-xs font-black w-6 h-6 rounded-full flex items-center justify-center shadow-xl shadow-red-600/50 group-hover:scale-110 transition-transform">
                  {itemCount}
                </span>
              )}
            </a>

            <button
              onClick={logout}
              className="p-3 rounded-xl text-gray-600 hover:text-red-600 hover:bg-red-50 transition-all"
              title="Logout"
            >
              <LogOut className="w-6 h-6" />
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
