import { useCallback } from "react";
import { ethers } from "ethers";
import { CONTRACT_ADDRESS, CONTRACT_ABI } from "../contracts/config";

declare global {
  interface Window {
    ethereum?: any;
  }
}

export function useContract() {
  // Read provider (no wallet needed)
  const getReadContract = useCallback(() => {
    const rpc = import.meta.env.VITE_RPC_URL;
    const provider = new ethers.JsonRpcProvider(rpc);
    return new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, provider);
  }, []);

  // Write provider (MetaMask signer)
  const getWriteContract = useCallback(async () => {
    if (!window.ethereum) throw new Error("MetaMask not found");
    const provider = new ethers.BrowserProvider(window.ethereum);
    const signer = await provider.getSigner();
    return new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
  }, []);

  return { getReadContract, getWriteContract };
}
