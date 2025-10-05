const hre = require("hardhat");

async function main() {
  console.log("🔍 Finding minimum gas price for HeLa...");
  
  const [deployer] = await hre.ethers.getSigners();
  
  // Get current network gas price
  try {
    const feeData = await hre.ethers.provider.getFeeData();
    console.log("🌐 Network suggested gas price:", hre.ethers.formatUnits(feeData.gasPrice || 0, "gwei"), "Gwei");
  } catch (e) {
    console.log("⚠️ Could not get network gas price");
  }
  
  // Check recent transactions for gas prices
  try {
    const latestBlock = await hre.ethers.provider.getBlock("latest");
    console.log("📊 Latest block number:", latestBlock?.number);
    console.log("📊 Gas used in latest block:", latestBlock?.gasUsed?.toString());
  } catch (e) {
    console.log("⚠️ Could not get block info");
  }
  
  console.log("\n💡 Suggestion: HeLa might need 1000+ Gwei gas price");
  console.log("💰 With 10 HLUSD, you can afford ~400 Gwei for 25M gas");
}

main().catch(console.error);
