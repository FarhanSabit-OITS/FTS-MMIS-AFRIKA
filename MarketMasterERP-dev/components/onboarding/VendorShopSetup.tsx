import React, { useState, useEffect } from "react";
import {
  Store,
  MapPin,
  LayoutGrid,
  ArrowRight,
  CheckCircle2,
  Wallet,
  Building2,
  X,
} from "lucide-react";
import { InputLegacy } from "../ui/InputLegacy";
import { ButtonLegacy } from "../ui/ButtonLegacy";
import { ApiService } from "../../services/api";
import { UserProfile } from "../../types";
import { useQuery } from "@tanstack/react-query";
import { AuthQuery } from "@/gateway/auth/auth.query";

interface VendorShopSetupProps {
  user: UserProfile;
  onSuccess: (updatedUser: UserProfile) => void;
}

export const VendorShopSetup: React.FC<VendorShopSetupProps> = ({
  user,
  onSuccess,
}) => {
  const { data: userData } = useQuery(AuthQuery.me());
  const [shopName, setShopName] = useState(user.name + "'s Shop");
  const [stallNumber, setStallNumber] = useState("");
  const [monthlyRent, setMonthlyRent] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!userData?.marketId) {
      setError("Please select a market.");
      return;
    }
    if (!shopName) {
      setError("Shop name is required.");
      return;
    }
    if (!monthlyRent || Number(monthlyRent) <= 0) {
      setError("Please enter a valid monthly rent amount.");
      return;
    }

    setLoading(true);

    try {
      const response = await ApiService.vendors.setupShop({
        marketId: userData.marketId,
        shopName,
        stallNumber: stallNumber || undefined,
        monthlyRent: Number(monthlyRent),
      });

      const { user: updatedUser } = response.data.data;

      // Update local storage
      const currentUser = JSON.parse(localStorage.getItem("mmis_user") || "{}");
      const newUserData = { ...currentUser, ...updatedUser };
      localStorage.setItem("mmis_user", JSON.stringify(newUserData));

      onSuccess(newUserData);
    } catch (err: any) {
      console.error("Setup Shop Error:", err);
      setError(
        err.response?.data?.message ||
          "Failed to create shop. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100 font-medium">
            {error}
          </div>
        )}

        <InputLegacy
          label="Market Location"
          icon={Building2}
          value={userData?.marketName}
          disabled
        />

        <InputLegacy
          label="Shop / Business Name"
          icon={Store}
          placeholder="e.g. Mama Mboga Fresh"
          value={shopName}
          onChange={(e: any) => setShopName(e.target.value)}
          required
        />

        <InputLegacy
          label="Stall Number (Optional)"
          icon={LayoutGrid}
          placeholder="e.g. S-01 (Leave empty to auto-assign)"
          value={stallNumber}
          onChange={(e: any) => setStallNumber(e.target.value)}
        />

        <InputLegacy
          label="Monthly Rent (UGX)"
          icon={Wallet}
          type="number"
          min="0"
          step="0.01"
          placeholder="e.g. 150000"
          value={monthlyRent}
          onChange={(e: any) => setMonthlyRent(e.target.value)}
          required
        />

        <ButtonLegacy
          type="submit"
          loading={loading}
          className="w-full h-12 font-bold shadow-lg shadow-indigo-100 mt-2"
        >
          Launch Shop <ArrowRight size={16} className="ml-2" />
        </ButtonLegacy>

        <ButtonLegacy
          type="button"
          className="w-full h-12 font-bold mt-2 border border-destructive bg-transparent text-destructive"
          onClick={() => ApiService.auth.logout()}
        >
          <span className="text-destructive inline-flex items-center">
            Exit Setup <X size={16} className="ml-2" />
          </span>
        </ButtonLegacy>
      </form>

      <div className="bg-blue-50 p-4 rounded-xl border border-blue-100 flex gap-3">
        <CheckCircle2 className="text-blue-600 shrink-0 mt-0.5" size={20} />
        <p className="text-sm text-blue-800 leading-relaxed">
          <strong>Note:</strong> Your monthly rent is saved during setup so the
          market team can manage rent and payment tracking correctly later on.
        </p>
      </div>
    </div>
  );
};
