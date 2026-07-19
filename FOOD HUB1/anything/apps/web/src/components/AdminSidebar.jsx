import React from "react";
import {
  LayoutDashboard,
  UtensilsCrossed,
  ClipboardList,
  Users,
  LogOut,
  Home,
  ChevronRight,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function AdminSidebar() {
  const { logout } = useAuth();

  const menuItems = [
    { name: "Dashboard", path: "/admin/dashboard", icon: LayoutDashboard },
    { name: "Food Items", path: "/admin/food", icon: UtensilsCrossed },
    { name: "Manage Orders", path: "/admin/orders", icon: ClipboardList },
    { name: "Customers", path: "/admin/users", icon: Users },
  ];

  return (
    <div className="w-64 bg-gray-900 min-h-screen flex flex-col fixed left-0 top-0 shadow-2xl z-50">
      <div className="p-8 border-b border-gray-800">
        <h1 className="text-xl font-black text-white font-crimson-text flex items-center gap-2">
          <div className="bg-orange-600 p-1.5 rounded-lg">
            <UtensilsCrossed size={20} />
          </div>
          FoodHub Admin
        </h1>
      </div>

      <nav className="flex-1 p-4 space-y-2 mt-4">
        {menuItems.map((item) => {
          const isActive = window.location.pathname === item.path;
          return (
            <a
              key={item.name}
              href={item.path}
              className={`flex items-center justify-between p-4 rounded-xl font-bold transition-all group ${
                isActive
                  ? "bg-orange-600 text-white shadow-lg shadow-orange-900/20"
                  : "text-gray-400 hover:bg-gray-800 hover:text-white"
              }`}
            >
              <div className="flex items-center gap-3">
                <item.icon
                  size={20}
                  className={
                    isActive
                      ? "text-white"
                      : "text-gray-500 group-hover:text-orange-500"
                  }
                />
                {item.name}
              </div>
              {isActive && <ChevronRight size={16} />}
            </a>
          );
        })}
      </nav>

      <div className="p-4 border-t border-gray-800 space-y-2">
        <a
          href="/home"
          className="flex items-center gap-3 p-4 text-gray-400 hover:text-white font-bold transition-colors"
        >
          <Home size={20} /> View Website
        </a>
        <button
          onClick={logout}
          className="w-full flex items-center gap-3 p-4 text-red-400 hover:text-red-300 font-bold transition-colors"
        >
          <LogOut size={20} /> Logout
        </button>
      </div>
    </div>
  );
}
