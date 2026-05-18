import React, { useEffect, useState } from "react";
import { ApiService } from "../services/api";

export const InviteMarketMaster: React.FC = () => {
  const [markets, setMarkets] = useState<{ id: string; name: string }[]>([]);
  const [marketId, setMarketId] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    ApiService.superadmin.getMarkets()
      .then((rows: any[]) => setMarkets((rows || []).map((m) => ({ id: m.id, name: m.name }))))
      .catch(() => setErr("Failed to load markets"));
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    setErr(null);
    if (!marketId || !email) {
      setErr("Market and email are required");
      return;
    }
    try {
      setLoading(true);
      const res = await ApiService.superadmin.inviteMarketMaster({ email, marketId });
      setMsg(res.data?.message || "Invitation sent");
      setEmail("");
    } catch (e: any) {
      setErr(e?.response?.data?.message || "Failed to send invitation");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto bg-white rounded-xl border border-slate-200 p-6">
      <h2 className="text-xl font-bold text-slate-900 mb-2">Invite MarketMaster</h2>
      <p className="text-sm text-slate-600 mb-6">Select a market, enter email, and send onboarding link.</p>
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="block text-sm font-semibold mb-2">Market</label>
          <select className="w-full border rounded-lg px-3 py-2" value={marketId} onChange={(e) => setMarketId(e.target.value)}>
            <option value="">Select market</option>
            {markets.map((m) => (
              <option key={m.id} value={m.id}>{m.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-semibold mb-2">Email</label>
          <input className="w-full border rounded-lg px-3 py-2" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="user@marketmaster.ug" />
        </div>
        {msg && <div className="text-sm text-green-700 bg-green-50 border border-green-200 rounded p-3">{msg}</div>}
        {err && <div className="text-sm text-red-700 bg-red-50 border border-red-200 rounded p-3">{err}</div>}
        <button disabled={loading} className="px-4 py-2 rounded-lg bg-slate-900 text-white disabled:opacity-60" type="submit">
          {loading ? "Sending..." : "Send Request"}
        </button>
      </form>
    </div>
  );
};
