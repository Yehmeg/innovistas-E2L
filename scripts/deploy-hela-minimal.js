const hre = require("hardhat");

async function main() {
  console.log("🚀 Minimal HeLa Testnet Deployment");
  
  const [deployer] = await hre.ethers.getSigners();
  const balance = await hre.ethers.provider.getBalance(deployer.address);
  
  console.log("📍 Address:", deployer.address);
  console.log("💰 Balance:", hre.ethers.formatEther(balance), "HLUSD");
  
  if (balance < hre.ethers.parseEther("0.1")) {
    console.log("❌ Need more HLUSD - visit faucet");
    console.log("🚰 https://testnet-faucet.helachain.com");
    return;
  }
  
  console.log("🏗️ Deploying with minimal gas...");
  const StudyChainE2L = await hre.ethers.getContractFactory("StudyChainE2L");
  
  // Deploy with minimal gas settings
  const studychain = await StudyChainE2L.deploy({
    gasLimit: 15000000, // Reduced gas limit
    gasPrice: hre.ethers.parseUnits("100", "gwei") // Lower gas price
  });
  
  await studychain.waitForDeployment();
  const address = await studychain.getAddress();
  
  console.log("�� SUCCESS ON HELA TESTNET!");
  console.log("📍 Contract:", address);
  console.log("🌐 Explorer:", `https://testnet-blockexplorer.helachain.com/address/${address}`);
}

main().catch(console.error);
