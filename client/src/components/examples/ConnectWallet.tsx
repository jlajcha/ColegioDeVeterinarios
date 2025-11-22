import ConnectWallet from "../ConnectWallet";

export default function ConnectWalletExample() {
  const handleConnect = (address: string) => {
    console.log("Wallet connected:", address);
  };

  return <ConnectWallet onConnect={handleConnect} />;
}
