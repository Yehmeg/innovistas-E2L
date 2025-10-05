// check-wallet.js - Check current wallet address and balance
const { ethers } = require("hardhat");

async function main() {
  const [deployer] = await ethers.getSigners();
  const balance = await ethers.provider.getBalance(deployer.address);
  
  console.log("�� CURRENT WALLET INFO:");
  console.log("📍 Deployer address:", deployer.address);
  console.log("💰 Balance:", ethers.formatEther(balance), "HLUSD");
  console.log("✅ Ready to deploy:", parseFloat(ethers.formatEther(balance)) >= 6.0 ? "YES" : "NO - Need more HLUSD");
  
  if (parseFloat(ethers.formatEther(balance)) < 6.0) {
    console.log("\n🚰 GET HLUSD FROM FAUCET:");
    console.log("Visit: https://testnet-faucet.helachain.com");
    console.log("Paste address:", deployer.address);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
