import WalletConnect from "./components/WalletConnect";
import SupplierManagement from "./components/SupplierManagement";
import InventoryManagement from "./components/InventoryManagement";
import OrderManagement from "./components/OrderManagement";
import "./App.css";

export default function App() {
  return (
    <div style={{ maxWidth: 900, margin: "0 auto", padding: 16 }}>
      <h2>Frozen Food Supply Chain (Sepolia)</h2>
      <WalletConnect />
      <div style={{ display: "grid", gap: 16 }}>
        <SupplierManagement />
        <InventoryManagement />
        <OrderManagement />
      </div>
    </div>
  );
}
