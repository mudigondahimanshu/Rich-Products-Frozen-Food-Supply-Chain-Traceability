import { useState } from "react";
import { useContract } from "../hooks/useContract";

export default function OrderManagement() {
  const { getWriteContract, getReadContract } = useContract();
  const [productId, setProductId] = useState<number>(0);
  const [newStatus, setNewStatus] = useState("");
  const [newLocation, setNewLocation] = useState("");
  const [readResult, setReadResult] = useState<string>("");

  async function updateStatus(e: React.FormEvent) {
    e.preventDefault();
    try {
      const c = await getWriteContract();
      const tx = await c.updateProductStatus(BigInt(productId), newStatus, newLocation);
      alert(`Tx sent: ${tx.hash}`);
      await tx.wait();
      alert("✅ Updated!");
    } catch (e: any) { alert(e?.message ?? e); }
  }

  async function fetchProduct() {
    try {
      const c = getReadContract();
      const p = await c.getProduct(BigInt(productId));
      setReadResult(JSON.stringify(p, null, 2));
    } catch (e: any) { setReadResult("❌ " + (e?.message ?? e)); }
  }

  return (
    <div style={{ padding: 12, border: "1px solid #eee", borderRadius: 8 }}>
      <h3>Order / Tracking</h3>

      <div style={{ display:"flex", gap:8, alignItems:"center", flexWrap:"wrap" }}>
        <input type="number" value={productId} onChange={e=>setProductId(Number(e.target.value))} min={0} placeholder="Product ID" />
        <button onClick={fetchProduct}>Get Product</button>
      </div>

      <pre style={{ background:"#f8f8f8", padding:8, borderRadius:6, marginTop:8, maxWidth:600, overflow:"auto" }}>
        {readResult}
      </pre>

      <form onSubmit={updateStatus} style={{ display:"flex", gap:8, flexWrap:"wrap", marginTop:8 }}>
        <input value={newStatus} onChange={e=>setNewStatus(e.target.value)} placeholder="New Status" required />
        <input value={newLocation} onChange={e=>setNewLocation(e.target.value)} placeholder="New Location" required />
        <button type="submit">Update Status</button>
      </form>
    </div>
  );
}
