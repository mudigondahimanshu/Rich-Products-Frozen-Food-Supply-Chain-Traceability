import { useState } from "react";
import { useContract } from "../hooks/useContract";

export default function SupplierManagement() {
  const { getWriteContract, getReadContract } = useContract();
  const [name, setName] = useState("");
  const [score, setScore] = useState<number>(0);
  const [status, setStatus] = useState<string>("");

  const [supplierIdToView, setSupplierIdToView] = useState<number>(0);
  const [viewData, setViewData] = useState<string>("");

  // ------------------------
  // 🧩 Function to add supplier
  // ------------------------
  async function addSupplier(e: React.FormEvent) {
    e.preventDefault();
    setStatus("Submitting...");
    try {
      const contract = await getWriteContract();
      const tx = await contract.addSupplier(name, BigInt(score));
      setStatus("⏳ Pending tx: " + tx.hash);
      await tx.wait();
      setStatus("✅ Supplier added!");
      setName("");
      setScore(0);
    } catch (err: any) {
      setStatus("❌ " + (err?.message ?? err));
    }
  }

  // ------------------------
  // 🔍 Function to view supplier by ID
  // ------------------------
  async function viewSupplier() {
    setViewData("Fetching...");
    try {
      const contract = await getReadContract();
      const supplier = await contract.getSupplier(BigInt(supplierIdToView));
      setViewData(
        `✅ Supplier Found:\nID: ${supplier.id}\nName: ${supplier.name}\nScore: ${supplier.score}\nActive: ${supplier.active}`
      );
    } catch (err: any) {
      setViewData("❌ " + (err?.shortMessage ?? err?.message ?? String(err)));
    }
  }

  // ------------------------
  // 🧱 UI
  // ------------------------
  return (
    <div style={{ padding: 12, border: "1px solid #eee", borderRadius: 8 }}>
      <h3>Supplier Management</h3>

      {/* Add Supplier Section */}
      <form
        onSubmit={addSupplier}
        style={{ display: "flex", gap: 8, flexWrap: "wrap" }}
      >
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Supplier Name"
          required
        />
        <input
          type="number"
          value={score}
          onChange={(e) => setScore(Number(e.target.value))}
          min={0}
          placeholder="Initial Score"
          required
        />
        <button type="submit">Add Supplier</button>
      </form>
      <div style={{ marginTop: 8 }}>{status}</div>

      {/* View Supplier Section */}
      <hr style={{ margin: "16px 0", borderColor: "#444" }} />
      <h4>View Supplier Info</h4>
      <div style={{ display: "flex", gap: 8 }}>
        <input
          type="number"
          min={0}
          value={supplierIdToView}
          onChange={(e) => setSupplierIdToView(Number(e.target.value))}
          placeholder="Supplier ID"
        />
        <button onClick={viewSupplier}>View Supplier</button>
      </div>
      <pre
        style={{
          marginTop: 8,
          background: "#111",
          color: "#ddd",
          padding: 8,
          borderRadius: 6,
          whiteSpace: "pre-wrap",
        }}
      >
        {viewData}
      </pre>
    </div>
  );
}
