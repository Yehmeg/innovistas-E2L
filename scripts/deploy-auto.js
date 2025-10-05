const hre = require("hardhat");
const fs = require("fs");

async function main() {
  console.log("🚀 Deploying StudyChain E2L with Auto Gas Estimation...");
  console.log("=" .repeat(60));

  const [deployer] = await hre.ethers.getSigners();
  console.log("📍 Deployer:", deployer.address);
  
  const balance = await hre.ethers.provider.getBalance(deployer.address);
  console.log("💰 Balance:", hre.ethers.formatEther(balance), "HLUSD");

  if (balance < hre.ethers.parseEther("1.0")) {
    console.log("⚠️ Balance might be too low!");
    return;
  }

  console.log("\n🏗️ Deploying with automatic gas estimation...");
  const StudyChainE2L = await hre.ethers.getContractFactory("StudyChainE2L");

  try {
    // Get current gas price from network
    const feeData = await hre.ethers.provider.getFeeData();
    console.log("⛽ Network gas price:", hre.ethers.formatUnits(feeData.gasPrice || 0, "gwei"), "Gwei");
    
    // Deploy with AUTO gas estimation (no manual settings)
    const studychain = await StudyChainE2L.deploy();

    console.log("⏳ Waiting for deployment...");
    await studychain.waitForDeployment();

    const deployedAddress = await studychain.getAddress();
    const deploymentTx = studychain.deploymentTransaction();

    console.log("\n🎉 SUCCESS!");
    console.log("📍 Contract Address:", deployedAddress);
    console.log("�� Transaction Hash:", deploymentTx?.hash);
    console.log("🌐 HeLa Explorer:", `https://testnet-blockexplorer.helachain.com/address/${deployedAddress}`);

    // Save deployment info
    const deploymentInfo = {
      network: "Hela Official Runtime Testnet",
      chainId: 666888,
      contractAddress: deployedAddress,
      transactionHash: deploymentTx?.hash,
      deployedAt: new Date().toISOString(),
      deployer: deployer.address
    };

    fs.writeFileSync("deployment-success.json", JSON.stringify(deploymentInfo, null, 2));
    console.log("📝 Deployment saved to deployment-success.json");

  } catch (error) {
    console.error("\n❌ Auto deployment failed:", error.message);
    throw error;
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
