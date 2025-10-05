const hre = require("hardhat");

async function main() {
  console.log("🚀 HeLa Testnet Deployment - High Gas Price");
  console.log("=" .repeat(50));
  
  const [deployer] = await hre.ethers.getSigners();
  const balance = await hre.ethers.provider.getBalance(deployer.address);
  
  console.log("📍 Address:", deployer.address);
  console.log("�� Balance:", hre.ethers.formatEther(balance), "HLUSD");
  
  if (balance < hre.ethers.parseEther("0.5")) {
    console.log("❌ Need at least 0.5 HLUSD for high gas deployment");
    return;
  }
  
  // Try progressively higher gas prices until one works
  const gasPrices = [
    { name: "500 Gwei", value: hre.ethers.parseUnits("500", "gwei") },
    { name: "1000 Gwei (1 Gwei = 1e9)", value: hre.ethers.parseUnits("1000", "gwei") },
    { name: "2000 Gwei", value: hre.ethers.parseUnits("2000", "gwei") },
    { name: "5000 Gwei", value: hre.ethers.parseUnits("5000", "gwei") }
  ];
  
  console.log("🏗️ Trying deployment with escalating gas prices...");
  const StudyChainE2L = await hre.ethers.getContractFactory("StudyChainE2L");
  
  for (const gasOption of gasPrices) {
    try {
      console.log(`\n⚡ Attempting with ${gasOption.name}...`);
      
      const studychain = await StudyChainE2L.deploy({
        gasLimit: 25000000,
        gasPrice: gasOption.value
      });
      
      console.log("⏳ Deployment transaction sent, waiting for confirmation...");
      await studychain.waitForDeployment();
      
      const address = await studychain.getAddress();
      const tx = studychain.deploymentTransaction();
      
      console.log("\n🎉🎉🎉 SUCCESS ON HELA TESTNET! 🎉🎉🎉");
      console.log("📍 Contract Address:", address);
      console.log("🔗 Transaction Hash:", tx?.hash);
      console.log("⛽ Gas Price Used:", gasOption.name);
      console.log("💰 Estimated Cost:", hre.ethers.formatEther(
        BigInt(25000000) * gasOption.value
      ), "HLUSD");
      console.log("🌐 HeLa Explorer:", `https://testnet-blockexplorer.helachain.com/address/${address}`);
      console.log("🔍 Transaction:", `https://testnet-blockexplorer.helachain.com/tx/${tx?.hash}`);
      
      // Save deployment info
      const fs = require("fs");
      const deploymentInfo = {
        network: "Hela Official Runtime Testnet",
        chainId: 666888,
        contractAddress: address,
        transactionHash: tx?.hash,
        gasPrice: gasOption.name,
        deployedAt: new Date().toISOString(),
        deployer: deployer.address,
        explorer: `https://testnet-blockexplorer.helachain.com/address/${address}`
      };
      
      fs.writeFileSync("deployment-hela-success.json", JSON.stringify(deploymentInfo, null, 2));
      console.log("📝 Deployment info saved to deployment-hela-success.json");
      
      return; // Success! Exit the function
      
    } catch (error) {
      if (error.message.includes("gas price too low")) {
        console.log(`❌ ${gasOption.name} too low, trying higher...`);
        continue;
      } else {
        console.error(`❌ Failed with ${gasOption.name}:`, error.message);
        if (error.message.includes("insufficient funds")) {
          console.log("💰 Need more HLUSD for this gas price");
          continue;
        } else {
          throw error; // Different error, stop trying
        }
      }
    }
  }
  
  console.log("\n❌ All gas price attempts failed");
  console.log("💡 HeLa testnet might require even higher gas prices");
  console.log("🔄 Try getting more HLUSD and running again");
}

main().catch(console.error);
