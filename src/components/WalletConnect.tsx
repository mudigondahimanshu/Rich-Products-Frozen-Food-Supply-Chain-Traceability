import { useEffect, useState } from "react";
import { ethers } from "ethers";

const SEPOLIA_CHAIN_HEX = "0xaa36a7"; // 11155111

export default function WalletConnect() {
  const [account, setAccount] = useState<string>("");
  const [chainId, setChainId] = useState<string>("");

  const isSepolia = chainId?.toLowerCase() === SEPOLIA_CHAIN_HEX;

  async function connect() {
    if (!window.ethereum) return alert("Install MetaMask");
    const provider = new ethers.BrowserProvider(window.ethereum);
    await provider.send("eth_requestAccounts", []);
    const signer = await provider.getSigner();
    setAccount(await signer.getAddress());
    const net = await provider.getNetwork();
    setChainId("0x" + Number(net.chainId).toString(16));

    // listeners
    window.ethereum.on?.("accountsChanged", (accs: string[]) => {
      setAccount(accs?.[0] ?? "");
    });
    window.ethereum.on?.("chainChanged", (cid: string) => setChainId(cid));
  }

  async function switchToSepolia() {
    if (!window.ethereum) return;
    try {
      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: SEPOLIA_CHAIN_HEX }],
      });
    } catch (e: any) {
      // chain not added
      if (e?.code === 4902) {
        await window.ethereum.request({
          method: "wallet_addEthereumChain",
          params: [{
            chainId: SEPOLIA_CHAIN_HEX,
            chainName: "Sepolia",
            nativeCurrency: { name: "Sepolia ETH", symbol: "ETH", decimals: 18 },
            rpcUrls: [import.meta.env.VITE_RPC_URL].filter(Boolean),
            blockExplorerUrls: ["https://sepolia.etherscan.io", "https://eth-sepolia.blockscout.com"],
          }],
        });
      }
    }
  }

  useEffect(() => {
    // try to populate chain/account on load (no prompt)
    (async () => {
      if (!window.ethereum) return;
      const provider = new ethers.BrowserProvider(window.ethereum);
      const net = await provider.getNetwork();
      setChainId("0x" + Number(net.chainId).toString(16));
      const accs = await window.ethereum.request?.({ method: "eth_accounts" });
      if (accs?.length) setAccount(accs[0]);
    })();
  }, []);

  return (
    <div style={{ padding: 12, border: "1px solid #eee", borderRadius: 8, marginBottom: 16 }}>
      <div style={{ marginBottom: 8 }}>
        <strong>Wallet:</strong> {account || "Not connected"}
      </div>
      <div style={{ marginBottom: 8 }}>
        <strong>Network:</strong> {isSepolia ? "Sepolia ✅" : `Other (${chainId || "?"}) ❌`}
      </div>
      <div style={{ display: "flex", gap: 8 }}>
        <button onClick={connect}>Connect MetaMask</button>
        {!isSepolia && <button onClick={switchToSepolia}>Switch to Sepolia</button>}
      </div>
    </div>
  );
}
