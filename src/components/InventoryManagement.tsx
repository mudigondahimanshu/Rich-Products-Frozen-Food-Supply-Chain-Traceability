import { useState } from "react";
import { useContract } from "../hooks/useContract";

export default function InventoryManagement() {
  const { getWriteContract } = useContract();
  const [name, setName] = useState("");
  const [supplierId, setSupplierId] = useState<number>(0);
  const [location, setLocation] = useState("");
  const [status, setStatus] = useState("");

  async function register(e: React.FormEvent) {
    e.preventDefault();
    setStatus("Submitting...");
    try {
      const c = await getWriteContract();
      const tx = await c.registerProduct(name, BigInt(supplierId), location);
      setStatus(`Pending: ${tx.hash}`);
      await tx.wait();
      setStatus("✅ Product registered");
      setName(""); setSupplierId(0); setLocation("");
    } catch (e: any) {
      setStatus("❌ " + (e?.shortMessage ?? e?.message ?? String(e)));
    }
  }

  return (
    <div style={{ padding: 12, border: "1px solid #eee", borderRadius: 8 }}>
      <h3>Inventory Management</h3>
      <form onSubmit={register} style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <input value={name} onChange={e=>setName(e.target.value)} placeholder="Product Name" required />
        <input type="number" min={0} value={supplierId} onChange={e=>setSupplierId(Number(e.target.value))} placeholder="Supplier ID" required />
        <input value={location} onChange={e=>setLocation(e.target.value)} placeholder="Initial Location" required />
        <button type="submit">Register Product</button>
      </form>
      <div style={{ marginTop: 8, color: "#555" }}>{status}</div>
    </div>
  );
}
