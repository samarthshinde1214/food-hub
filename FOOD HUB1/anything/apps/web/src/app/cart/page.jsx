import React, { useState } from "react";
import Navbar from "../../components/Navbar";
import { useCart } from "../../context/CartContext";
import { useAuth } from "../../context/AuthContext";
import {
  Trash2,
  Plus,
  Minus,
  ShoppingBag,
  CreditCard,
  Truck,
  ArrowLeft,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";

export default function CartPage() {
  const { cart, removeFromCart, updateQuantity, totalAmount, clearCart } =
    useCart();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1); // 1: Cart, 2: Checkout

  const [address, setAddress] = useState({
    street: "",
    city: "",
    phone: "",
  });

  const handleCheckout = async (e) => {
    e.preventDefault();

    if (!user) {
      toast.error("Please login to place an order");
      window.location.href = "/login?role=customer";
      return;
    }

    if (!address.street || !address.city || !address.phone) {
      toast.error("Please fill in all delivery details");
      return;
    }

    setLoading(true);
    const finalTotal = (totalAmount * 1.05).toFixed(2);

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: user.id,
          items: cart.map((i) => ({
            id: i.id,
            name: i.name,
            quantity: i.quantity,
            price: i.price,
          })),
          total_amount: parseFloat(finalTotal),
          delivery_details: address,
        }),
      });

      const data = await response.json();

      if (response.ok && data.order) {
        toast.success("🎉 Order placed successfully!");
        clearCart();
        setTimeout(() => {
          window.location.href = `/receipt/${data.order.id}`;
        }, 600);
        return;
      }

      // ── Handle stale cart IDs (food item deleted / DB re-seeded) ──────
      if (response.status === 422 && data.code === "ITEM_NOT_FOUND") {
        toast.error(
          data.error || "Some items are unavailable. Refreshing your cart…",
        );
        // Clear stale cart so user re-adds fresh items
        clearCart();
        setTimeout(() => {
          window.location.href = "/menu";
        }, 2000);
        return;
      }

      // Any other error
      toast.error(data.error || "Failed to place order. Please try again.");
    } catch (err) {
      console.error("Order network error:", err);
      toast.error(
        "Network error – please check your connection and try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  if (cart.length === 0 && step === 1) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <Navbar />
        <div className="flex-1 flex flex-center items-center justify-center p-4">
          <div className="text-center bg-white p-12 rounded-3xl shadow-xl max-w-lg w-full">
            <div className="w-24 h-24 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-8">
              <ShoppingBag className="w-12 h-12 text-orange-600" />
            </div>
            <h2 className="text-3xl font-bold text-gray-800 mb-4 font-crimson-text">
              Your cart is empty
            </h2>
            <p className="text-gray-500 mb-8 text-lg">
              Looks like you haven't added anything to your cart yet.
            </p>
            <a
              href="/menu"
              className="inline-block px-10 py-4 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-2xl shadow-lg shadow-orange-200 transition-all text-lg"
            >
              Start Ordering
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex items-center gap-4 mb-10">
          <button
            onClick={() => (step === 2 ? setStep(1) : window.history.back())}
            className="p-3 bg-white rounded-xl shadow-sm hover:bg-orange-50 text-gray-600 border border-gray-100 transition-all"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <h1 className="text-4xl font-bold text-gray-800 font-crimson-text">
            {step === 1 ? "Your Shopping Cart" : "Checkout Details"}
          </h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {step === 1 ? (
              <div className="bg-white rounded-3xl shadow-lg border border-gray-100 overflow-hidden">
                <div className="divide-y divide-gray-100">
                  {cart.map((item) => (
                    <div
                      key={item.id}
                      className="p-6 flex flex-col sm:flex-row items-center gap-6 group"
                    >
                      <img
                        src={item.image_url}
                        className="w-24 h-24 rounded-2xl object-cover shadow-md group-hover:scale-105 transition-transform"
                        alt={item.name}
                      />
                      <div className="flex-1 text-center sm:text-left">
                        <h3 className="text-xl font-bold text-gray-800">
                          {item.name}
                        </h3>
                        <p className="text-orange-600 font-bold mt-1">
                          ${item.price}
                        </p>
                      </div>
                      <div className="flex items-center bg-gray-50 p-2 rounded-xl border border-gray-200">
                        <button
                          onClick={() => updateQuantity(item.id, -1)}
                          className="p-2 hover:bg-white hover:shadow-sm rounded-lg text-gray-600 transition-all"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <span className="w-12 text-center font-bold text-lg">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.id, 1)}
                          className="p-2 hover:bg-white hover:shadow-sm rounded-lg text-gray-600 transition-all"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="p-3 text-red-500 hover:bg-red-50 rounded-xl transition-all"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleCheckout}
                className="bg-white p-8 rounded-3xl shadow-lg border border-gray-100 space-y-6"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-bold text-gray-700 mb-2">
                      Delivery Street Address
                    </label>
                    <div className="relative">
                      <Truck className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                      <input
                        type="text"
                        required
                        value={address.street}
                        onChange={(e) =>
                          setAddress({ ...address, street: e.target.value })
                        }
                        className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 outline-none"
                        placeholder="123 Food Street"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">
                      City
                    </label>
                    <input
                      type="text"
                      required
                      value={address.city}
                      onChange={(e) =>
                        setAddress({ ...address, city: e.target.value })
                      }
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 outline-none"
                      placeholder="Your City"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      required
                      value={address.phone}
                      onChange={(e) =>
                        setAddress({ ...address, phone: e.target.value })
                      }
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 outline-none"
                      placeholder="+1234567890"
                    />
                  </div>
                </div>

                <div className="p-6 bg-orange-50 rounded-2xl border border-orange-100">
                  <h4 className="font-bold text-orange-800 mb-4 flex items-center gap-2">
                    <CreditCard className="w-5 h-5" /> Payment Method
                  </h4>
                  <div className="flex gap-4">
                    <label className="flex-1 flex items-center gap-3 p-4 bg-white rounded-xl border-2 border-orange-500 cursor-pointer">
                      <input
                        type="radio"
                        checked
                        readOnly
                        name="payment"
                        className="w-4 h-4 accent-orange-600"
                      />
                      <span className="font-bold text-gray-800">
                        Cash on Delivery
                      </span>
                    </label>
                  </div>
                </div>
              </form>
            )}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white p-8 rounded-3xl shadow-xl border border-gray-100 sticky top-28">
              <h3 className="text-2xl font-bold text-gray-800 mb-6 pb-6 border-b border-gray-100 font-crimson-text">
                Order Summary
              </h3>
              <div className="space-y-4 mb-8">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>
                  <span>${totalAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Delivery Fee</span>
                  <span className="text-green-600 font-bold">FREE</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Tax (5%)</span>
                  <span>${(totalAmount * 0.05).toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center pt-6 border-t border-gray-100">
                  <span className="text-xl font-bold text-gray-800">Total</span>
                  <span className="text-3xl font-black text-orange-600 font-crimson-text">
                    ${(totalAmount * 1.05).toFixed(2)}
                  </span>
                </div>
              </div>

              {step === 1 ? (
                <button
                  onClick={() => setStep(2)}
                  className="w-full py-5 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-2xl shadow-xl shadow-orange-200 transition-all flex items-center justify-center gap-3 text-lg"
                >
                  Proceed to Checkout{" "}
                  <ArrowLeft className="w-5 h-5 rotate-180" />
                </button>
              ) : (
                <button
                  onClick={handleCheckout}
                  disabled={loading}
                  className="w-full py-5 bg-green-600 hover:bg-green-700 text-white font-bold rounded-2xl shadow-xl shadow-green-200 transition-all flex items-center justify-center gap-3 text-lg disabled:opacity-50"
                >
                  {loading ? (
                    <Loader2 className="w-6 h-6 animate-spin" />
                  ) : (
                    "Place Order Now"
                  )}
                </button>
              )}

              <p className="text-center text-gray-400 text-sm mt-6">
                Secure checkout powered by Samarth & Bhapkar
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
