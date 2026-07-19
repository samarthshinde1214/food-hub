import React from "react";
import AdminSidebar from "../../../components/AdminSidebar";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Users, Mail, Shield, Trash2, Loader2, UserMinus } from "lucide-react";
import { toast } from "sonner";

export default function AdminUsers() {
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["admin_users_full"],
    queryFn: async () => {
      const res = await fetch("/api/users");
      return res.json();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id) => {
      const res = await fetch(`/api/users/${id}`, { method: "DELETE" });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["admin_users_full"]);
      toast.success("User removed from database");
    },
  });

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <AdminSidebar />
      <div className="flex-1 ml-64 p-10">
        <header className="mb-12">
          <h1 className="text-4xl font-black text-gray-800 font-crimson-text">
            Customer Management
          </h1>
          <p className="text-gray-500 mt-2">
            View and manage all registered users in your system.
          </p>
        </header>

        {isLoading ? (
          <div className="flex justify-center py-40">
            <Loader2 className="w-12 h-12 text-orange-600 animate-spin" />
          </div>
        ) : (
          <div className="bg-white rounded-[32px] shadow-xl border border-gray-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-gray-900 text-white text-xs font-black uppercase tracking-widest">
                  <tr>
                    <th className="px-10 py-6">Customer Name</th>
                    <th className="px-10 py-6">Email Address</th>
                    <th className="px-10 py-6">Role</th>
                    <th className="px-10 py-6">Joined Date</th>
                    <th className="px-10 py-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {data?.users?.map((user) => (
                    <tr
                      key={user.id}
                      className="hover:bg-gray-50 transition-colors group"
                    >
                      <td className="px-10 py-6">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-orange-100 rounded-2xl flex items-center justify-center text-orange-600 font-black">
                            {user.name.charAt(0).toUpperCase()}
                          </div>
                          <span className="font-bold text-gray-800">
                            {user.name}
                          </span>
                        </div>
                      </td>
                      <td className="px-10 py-6">
                        <div className="flex items-center gap-2 text-gray-500">
                          <Mail size={16} className="text-gray-300" />
                          {user.email}
                        </div>
                      </td>
                      <td className="px-10 py-6">
                        <span
                          className={`px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-2 w-fit ${
                            user.role === "admin"
                              ? "bg-purple-100 text-purple-700"
                              : "bg-blue-100 text-blue-700"
                          }`}
                        >
                          <Shield size={10} />
                          {user.role}
                        </span>
                      </td>
                      <td className="px-10 py-6 text-gray-400 font-medium">
                        {new Date(user.created_at).toLocaleDateString()}
                      </td>
                      <td className="px-10 py-6 text-right">
                        {user.role !== "admin" && (
                          <button
                            onClick={() => {
                              if (
                                confirm(
                                  "Are you sure you want to delete this user?",
                                )
                              )
                                deleteMutation.mutate(user.id);
                            }}
                            className="p-3 bg-red-50 text-red-500 rounded-xl hover:bg-red-500 hover:text-white transition-all shadow-sm"
                            title="Delete User"
                          >
                            <Trash2 size={20} />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                  {data?.users?.length === 0 && (
                    <tr>
                      <td colSpan="5" className="px-10 py-20 text-center">
                        <div className="flex flex-col items-center gap-4 text-gray-300">
                          <UserMinus size={64} />
                          <p className="text-xl font-bold">
                            No customers found
                          </p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
