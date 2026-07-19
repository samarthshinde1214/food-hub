"use client";

import React, { useState, useEffect } from "react";
import Navbar from "../../components/Navbar";
import { useAuth } from "../../context/AuthContext";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  Utensils,
  Clock,
  Star,
  Award,
  ChevronRight,
  Sparkles,
  Loader2,
} from "lucide-react";

export default function HomePage() {
  const { user, loading } = useAuth();
  const [animateHero, setAnimateHero] = useState(false);

  // Redirect admin to admin dashboard
  useEffect(() => {
    if (!loading && user?.role === "admin") {
      window.location.href = "/admin/dashboard";
    }
  }, [user, loading]);

  useEffect(() => {
    setAnimateHero(true);
  }, []);

  // Fetch food items to display by category
  const { data: foodData } = useQuery({
    queryKey: ["homepage_food"],
    queryFn: async () => {
      const res = await fetch("/api/food");
      if (!res.ok) throw new Error("Failed to fetch");
      return res.json();
    },
  });

  // Show loading while checking auth
  if (loading || (user && user.role === "admin")) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-12 h-12 text-orange-600 animate-spin" />
      </div>
    );
  }

  const categories = [
    {
      name: "Fast Food",
      description: "Quick bites, big flavors",
      icon: "🍔",
      color: "from-orange-500 to-red-500",
      items:
        foodData?.items?.filter((item) => item.category === "Fast Food") || [],
    },
    {
      name: "Beverages",
      description: "Refresh & recharge",
      icon: "🥤",
      color: "from-blue-500 to-cyan-500",
      items:
        foodData?.items?.filter((item) => item.category === "Beverages") || [],
    },
    {
      name: "Desserts",
      description: "Sweet indulgence",
      icon: "🍰",
      color: "from-pink-500 to-purple-500",
      items:
        foodData?.items?.filter((item) => item.category === "Desserts") || [],
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-orange-50 to-gray-50">
      <Navbar />

      {/* Hero Section with Animations */}
      <div className="relative h-[85vh] flex items-center overflow-hidden">
        {/* Animated Background Image */}
        <div
          className="absolute inset-0 z-0 scale-110 transition-transform duration-[2s]"
          style={{
            backgroundImage:
              'url("https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&q=80&w=2000")',
            backgroundSize: "cover",
            backgroundPosition: "center",
            filter: "brightness(0.5) blur(3px)",
          }}
        />

        {/* Animated Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-orange-900/80 via-transparent to-gray-900/80 z-[1]" />

        {/* Floating Decorative Elements */}
        <div className="absolute top-20 right-20 w-96 h-96 bg-orange-500/20 rounded-full blur-[120px] animate-pulse-slow z-[2]" />
        <div
          className="absolute bottom-20 left-20 w-96 h-96 bg-red-500/20 rounded-full blur-[120px] animate-pulse-slow z-[2]"
          style={{ animationDelay: "1s" }}
        />
        <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-yellow-500/10 rounded-full blur-[100px] animate-float z-[2]" />

        <div
          className={`relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center ${animateHero ? "animate-fade-in-up" : "opacity-0"}`}
        >
          <div className="max-w-4xl mx-auto space-y-8">
            <div className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-orange-600/30 to-red-600/30 border border-orange-500/50 backdrop-blur-xl rounded-full text-orange-300 font-bold tracking-wider text-sm uppercase shadow-2xl shadow-orange-900/50 animate-scale-in">
              <Sparkles className="w-4 h-4" />
              Delicious Moments Await
              <Sparkles className="w-4 h-4" />
            </div>
            <h1 className="text-6xl sm:text-8xl font-black text-white leading-tight font-crimson-text drop-shadow-2xl">
              Welcome to{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 via-red-400 to-orange-500 animate-pulse-slow">
                Samarth & Bhapkar
              </span>{" "}
              Food HUB
            </h1>
            <p className="text-2xl text-gray-100 leading-relaxed drop-shadow-lg max-w-3xl mx-auto">
              Experience the finest flavors and freshest ingredients in every
              bite. Your favorite food, delivered with love and speed.
            </p>
            <div className="flex flex-col sm:flex-row gap-6 pt-6 justify-center">
              <a
                href="/menu"
                className="group px-12 py-5 bg-gradient-to-r from-orange-600 to-orange-700 hover:from-orange-700 hover:to-red-700 text-white font-black rounded-2xl shadow-2xl shadow-orange-900/60 transition-all transform hover:scale-105 flex items-center justify-center gap-3 text-lg"
              >
                Order Now{" "}
                <ArrowRight className="w-6 h-6 group-hover:translate-x-2 transition-transform" />
              </a>
              <a
                href="/menu"
                className="px-12 py-5 bg-white/10 hover:bg-white/20 backdrop-blur-xl border-2 border-white/40 text-white font-black rounded-2xl transition-all transform hover:scale-105 flex items-center justify-center gap-3 text-lg shadow-2xl"
              >
                Explore Menu
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Food Categories Section - Main Focus */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-16">
          <h2 className="text-5xl font-black text-gray-800 mb-4 font-crimson-text">
            Explore Our Menu
          </h2>
          <p className="text-xl text-gray-600">
            Choose from our delicious categories
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 mb-16">
          {categories.map((category, idx) => (
            <a
              key={category.name}
              href={`/menu`}
              className="group relative bg-white rounded-3xl overflow-hidden shadow-2xl border border-gray-100 hover:shadow-3xl transition-all duration-500 transform hover:-translate-y-3"
              style={{ animationDelay: `${idx * 150}ms` }}
            >
              {/* Gradient Background */}
              <div
                className={`absolute inset-0 bg-gradient-to-br ${category.color} opacity-10 group-hover:opacity-20 transition-opacity`}
              />

              {/* Content */}
              <div className="relative p-10 text-center">
                <div
                  className="text-7xl mb-6 animate-float"
                  style={{ animationDelay: `${idx * 0.3}s` }}
                >
                  {category.icon}
                </div>
                <h3 className="text-3xl font-black text-gray-800 mb-3 group-hover:text-orange-600 transition-colors">
                  {category.name}
                </h3>
                <p className="text-gray-500 mb-6 text-lg">
                  {category.description}
                </p>
                <div className="inline-flex items-center gap-2 text-orange-600 font-bold group-hover:gap-4 transition-all">
                  View Items{" "}
                  <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </div>

                {/* Item Count Badge */}
                <div className="absolute top-6 right-6 bg-orange-600 text-white font-black px-4 py-2 rounded-full shadow-lg text-sm">
                  {category.items.length} items
                </div>
              </div>

              {/* Decorative Element */}
              <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-gradient-to-br from-orange-500/20 to-transparent rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700" />
            </a>
          ))}
        </div>
      </div>

      {/* Features Section with Animations */}
      <div className="bg-gradient-to-r from-orange-600 via-red-600 to-orange-600 py-24 overflow-hidden relative">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 w-72 h-72 bg-white rounded-full blur-[100px] animate-pulse-slow" />
          <div className="absolute bottom-10 right-10 w-96 h-96 bg-yellow-300 rounded-full blur-[120px] animate-float" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <h2 className="text-5xl font-black text-white text-center mb-16 font-crimson-text drop-shadow-xl">
            Why Choose Us?
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {[
              {
                icon: Utensils,
                title: "Quality Food",
                desc: "Fresh ingredients only",
                delay: "0ms",
              },
              {
                icon: Clock,
                title: "Fast Delivery",
                desc: "Warm meals in 30 mins",
                delay: "150ms",
              },
              {
                icon: Star,
                title: "Top Rated",
                desc: "Loved by thousands",
                delay: "300ms",
              },
              {
                icon: Award,
                title: "Best Price",
                desc: "Affordable & Delicious",
                delay: "450ms",
              },
            ].map((feature, i) => (
              <div
                key={i}
                className="bg-white/10 backdrop-blur-xl p-8 rounded-3xl border border-white/20 hover:bg-white/20 transition-all hover:scale-105 transform"
                style={{ animationDelay: feature.delay }}
              >
                <div
                  className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center mb-6 shadow-2xl animate-float"
                  style={{ animationDelay: `${i * 0.5}s` }}
                >
                  <feature.icon className="text-orange-600 w-9 h-9" />
                </div>
                <h3 className="text-2xl font-black text-white mb-3">
                  {feature.title}
                </h3>
                <p className="text-orange-100 text-lg">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Special Offer Banner */}
      <div className="bg-gray-900 py-20 overflow-hidden relative">
        <div className="absolute top-0 right-0 w-96 h-96 bg-orange-600/20 rounded-full blur-[150px] animate-pulse-slow" />
        <div
          className="absolute bottom-0 left-0 w-96 h-96 bg-red-600/20 rounded-full blur-[150px] animate-pulse-slow"
          style={{ animationDelay: "1.5s" }}
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <div className="inline-flex items-center gap-2 px-6 py-2 bg-orange-600/20 border border-orange-500/40 backdrop-blur-xl rounded-full text-orange-400 font-bold text-sm uppercase mb-8 animate-scale-in">
            <Sparkles className="w-4 h-4" />
            Limited Time Offer
          </div>
          <h2 className="text-6xl font-black text-white mb-6 font-crimson-text">
            First Order Discount!
          </h2>
          <p className="text-3xl text-gray-300 mb-10">
            Use code{" "}
            <span className="inline-block bg-gradient-to-r from-orange-500 to-red-500 text-white px-8 py-3 rounded-2xl font-black shadow-2xl shadow-orange-900/50 animate-pulse-slow">
              WELCOME20
            </span>{" "}
            for <span className="text-orange-400 font-black">20% OFF</span>
          </p>
          <a
            href="/menu"
            className="inline-block px-16 py-6 bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700 text-white font-black rounded-2xl shadow-2xl hover:shadow-orange-600/50 transition-all text-xl transform hover:scale-110"
          >
            Claim Offer Now
          </a>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-100 py-16">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-orange-600 to-red-600 mb-6 font-crimson-text">
            Samarth & Bhapkar Food HUB
          </h2>
          <p className="text-gray-600 mb-10 max-w-2xl mx-auto text-lg">
            Providing delicious memories since 2026. Join our family today and
            experience the magic of authentic flavors.
          </p>
          <div className="flex justify-center space-x-8 mb-10 text-gray-500">
            <a
              href="#"
              className="hover:text-orange-600 transition-colors font-bold text-lg"
            >
              Instagram
            </a>
            <a
              href="#"
              className="hover:text-orange-600 transition-colors font-bold text-lg"
            >
              Facebook
            </a>
            <a
              href="#"
              className="hover:text-orange-600 transition-colors font-bold text-lg"
            >
              Twitter
            </a>
          </div>
          <p className="text-sm text-gray-400">
            © 2026 Samarth & Bhapkar Food HUB. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
