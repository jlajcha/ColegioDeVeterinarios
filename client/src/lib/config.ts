// License NFT Contract (la que tiene mintLicense)
export const CONTRACT_ADDRESS = "0x6D15D550649D7ef4a8A621Fa3483a6fC2d1d6Ea0";

// Registry/Controller Contract
export const CONTROLLER_ADDRESS = "0x02501aEF944348984BFeF14eE9E8F6D0C6607f6e";

export const ABI = [
  {
    inputs: [
      {
        internalType: "address",
        name: "vet",
        type: "address",
      },
      {
        internalType: "uint256",
        name: "licenseNumber",
        type: "uint256",
      },
      {
        internalType: "uint256",
        name: "expireDate",
        type: "uint256",
      },
    ],
    name: "mintLicense",
    outputs: [
      {
        internalType: "uint256",
        name: "",
        type: "uint256",
      },
    ],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [
      {
        internalType: "uint256",
        name: "tokenId",
        type: "uint256",
      },
    ],
    name: "revokeLicense",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
];

export const REGISTRY_ABI = [
  {
    inputs: [
      {
        internalType: "uint256",
        name: "tokenId",
        type: "uint256",
      },
    ],
    name: "isValid",
    outputs: [
      {
        internalType: "bool",
        name: "",
        type: "bool",
      },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    name: "getAllRecords",
    outputs: [
      {
        components: [
          {
            internalType: "uint256",
            name: "tokenId",
            type: "uint256",
          },
          {
            internalType: "address",
            name: "walletAddress",
            type: "address",
          },
          {
            internalType: "uint256",
            name: "licenseNumber",
            type: "uint256",
          },
          {
            internalType: "uint256",
            name: "expireDate",
            type: "uint256",
          },
        ],
        internalType: "struct Record[]",
        name: "",
        type: "tuple[]",
      },
    ],
    stateMutability: "view",
    type: "function",
  },
];
