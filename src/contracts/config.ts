// frontend/src/constants.ts
export const CONTRACT_ADDRESS = "0x0Ee6274A3e18AFBC190C7272b0D73473A6A42c9f";

export const CONTRACT_ABI = [
  {
    "inputs": [],
    "stateMutability": "nonpayable",
    "type": "constructor"
  },
  {
    "inputs": [
      { "internalType": "string", "name": "_name", "type": "string" },
      { "internalType": "uint256", "name": "_initialScore", "type": "uint256" }
    ],
    "name": "addSupplier",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "string", "name": "_name", "type": "string" },
      { "internalType": "uint256", "name": "_supplierId", "type": "uint256" },
      { "internalType": "string", "name": "_location", "type": "string" }
    ],
    "name": "registerProduct",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "uint256", "name": "_productId", "type": "uint256" },
      { "internalType": "string", "name": "_newLocation", "type": "string" },
      { "internalType": "string", "name": "_status", "type": "string" }
    ],
    "name": "updateProductLocation",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "uint256", "name": "_productId", "type": "uint256" },
      { "internalType": "uint256", "name": "_backupSupplierId", "type": "uint256" }
    ],
    "name": "rerouteOrder",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [{ "internalType": "uint256", "name": "_supplierId", "type": "uint256" }],
    "name": "getSupplier",
    "outputs": [
      { "internalType": "uint256", "name": "id", "type": "uint256" },
      { "internalType": "string", "name": "name", "type": "string" },
      { "internalType": "uint256", "name": "score", "type": "uint256" },
      { "internalType": "bool", "name": "active", "type": "bool" }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [{ "internalType": "uint256", "name": "_productId", "type": "uint256" }],
    "name": "getProduct",
    "outputs": [
      { "internalType": "uint256", "name": "id", "type": "uint256" },
      { "internalType": "string", "name": "name", "type": "string" },
      { "internalType": "uint256", "name": "supplierId", "type": "uint256" },
      { "internalType": "string", "name": "currentLocation", "type": "string" },
      { "internalType": "string", "name": "status", "type": "string" }
    ],
    "stateMutability": "view",
    "type": "function"
  }
];
