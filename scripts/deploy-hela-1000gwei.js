const hre = require("hardhat");

async function main() {
  console.log("🚀 HeLa Testnet - Using Network-Suggested 1000 Gwei");
  console.log("=" .repeat(60));
  
  const [deployer] = await hre.ethers.getSigners();
  const balance = await hre.ethers.provider.getBalance(deployer.address);
  
  console.log("📍 Address:", deployer.address);
  console.log("💰 Balance:", hre.ethers.formatEther(balance), "HLUSD");
  
  const gasPrice = hre.ethers.parseUnits("1000", "gwei"); // Network suggested
  const gasLimit = 10000000; // Reduced gas limit to fit budget
  
  const estimatedCost = hre.ethers.formatEther(BigInt(gasLimit) * gasPrice);
  
  console.log("⚙️ Deployment Settings:");
  console.log("• Gas Price: 1000 Gwei (network suggested)");
  console.log("• Gas Limit:", gasLimit.toLocaleString());
  console.log("• Estimated Cost:", estimatedCost, "HLUSD");
  
  if (balance < (BigInt(gasLimit) * gasPrice)) {
    console.log("❌ Insufficient HLUSD for this deployment");
    console.log("💡 Need:", estimatedCost, "HLUSD");
    console.log("💰 Have:", hre.ethers.formatEther(balance), "HLUSD");
    return;
  }
  
  console.log("\n🏗️ Deploying StudyChain E2L to HeLa Testnet...");
  const StudyChainE2L = await hre.ethers.getContractFactory("StudyChainE2L");
  
  try {
    const studychain = await StudyChainE2L.deploy({
      gasLimit: gasLimit,
      gasPrice: gasPrice
    });
    
    console.log("⏳ Transaction sent! Waiting for confirmation...");
    console.log("📊 This may take 1-2 minutes on HeLa testnet...");
    
    await studychain.waitForDeployment();
    
    const address = await studychain.getAddress();
    const tx = studychain.deploymentTransaction();
    
    console.log("\n" + "🎉".repeat(20));
    console.log("✅ SUCCESS! DEPLOYED TO HELA OFFICIAL RUNTIME TESTNET!");
    console.log("📍 Contract Address:", address);
    console.log("🔗 Transaction Hash:", tx?.hash);
    console.log("⛽ Gas Used: 1000 Gwei");
    console.log("💰 Actual Cost:", hre.ethers.formatEther(
      (tx?.gasLimit || BigInt(gasLimit)) * gasPrice
    ), "HLUSD");
    
    console.log("\n🌐 EXPLORE YOUR DEPLOYMENT:");
    console.log("🔍 Contract:", `https://testnet-blockexplorer.helachain.com/address/${address}`);
    console.log("🔍 Transaction:", `https://testnet-blockexplorer.helachain.com/tx/${tx?.hash}`);
    
    // Check remaining balance
    const newBalance = await hre.ethers.provider.getBalance(deployer.address);
    console.log("💰 Remaining Balance:", hre.ethers.formatEther(newBalance), "HLUSD");
    
    // Save deployment info
    const fs = require("fs");
    const deploymentInfo = {
      success: true,
      network: "Hela Official Runtime Testnet",
      chainId: 666888,
      contractAddress: address,
      transactionHash: tx?.hash,
      gasPrice: "1000 Gwei",
      gasLimit: gasLimit,
      actualCost: hre.ethers.formatEther((tx?.gasLimit || BigInt(gasLimit)) * gasPrice) + " HLUSD",
      deployedAt: new Date().toISOString(),
      deployer: deployer.address,
      contractExplorer: `https://testnet-blockexplorer.helachain.com/address/${address}`,
      transactionExplorer: `https://testnet-blockexplorer.helachain.com/tx/${tx?.hash}`
    };
    
    fs.writeFileSync("deployment-hela-testnet-success.json", JSON.stringify(deploymentInfo, null, 2));
    
    console.log("\n🎯 NEXT STEPS:");
    console.log("1. ✅ Contract successfully deployed to HeLa testnet");
    console.log("2. 📋 Copy contract address:", address);
    console.log("3. 🔧 Update frontend hook with this address");
    console.log("4. 🦊 Add HeLa testnet to MetaMask if needed");
    console.log("5. 🚀 Your DApp is now live on real blockchain!");
    
    console.log("\n📝 Deployment saved to: deployment-hela-testnet-success.json");
    
  } catch (error) {
    console.error("\n❌ Deployment failed:", error.message);
    
    if (error.message.includes("gas price too low")) {
      console.log("💡 Try with even higher gas price (2000+ Gwei)");
    } else if (error.message.includes("insufficient funds")) {
      console.log("💰 Need more HLUSD - visit faucet again");
    } else {
      console.log("🔧 Unexpected error - check HeLa network status");
    }
    
    throw error;
  }
}

main().catch(console.error);
