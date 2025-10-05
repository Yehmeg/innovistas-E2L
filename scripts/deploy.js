// scripts/deploy.js - Hela with Auto Gas Price Detection

const hre = require("hardhat");
const fs = require("fs");

async function main() {
  // Get network info
  const network = hre.network.name;
  const chainId = hre.network.config.chainId;
  
  let networkName, currency, explorerUrl, isMainnet;
  
  if (chainId === 8668) {
    networkName = "Hela Official Runtime Mainnet";
    currency = "HLUSD";
    explorerUrl = "https://mainnet-blockexplorer.helachain.com";
    isMainnet = true;
  } else if (chainId === 666888) {
    networkName = "Hela Official Runtime Testnet";
    currency = "HLUSD";
    explorerUrl = "https://testnet-blockexplorer.helachain.com";
    isMainnet = false;
  } else if (chainId === 31337) {
    networkName = "Local Hardhat";
    currency = "ETH";
    explorerUrl = "http://localhost:8545";
    isMainnet = false;
  } else {
    networkName = "Unknown Network";
    currency = "ETH";
    explorerUrl = "Unknown";
    isMainnet = false;
  }

  console.log("🚀 Deploying StudyChain E2L to Hela Official Runtime...");
  console.log("=" .repeat(60));
  console.log(`🌐 Network: ${networkName}`);
  console.log(`🔗 Chain ID: ${chainId}`);
  console.log(`💱 Currency: ${currency}`);

  // Get deployer account
  const [deployer] = await hre.ethers.getSigners();
  console.log("📍 Deploying with account:", deployer.address);

  // Check balance
  const balance = await hre.ethers.provider.getBalance(deployer.address);
  console.log("💰 Account balance:", hre.ethers.formatEther(balance), currency);

  if (isMainnet && balance < hre.ethers.parseEther("0.1")) {
    console.log("⚠️ Warning: Low balance for Hela Official Runtime Mainnet!");
    console.log("💰 You need real HLUSD tokens for mainnet deployment");
  } else if (chainId === 666888 && balance < hre.ethers.parseEther("0.05")) {
    console.log("⚠️ Warning: Low balance for Hela Official Runtime Testnet!");
    console.log("🚰 Get free HLUSD from Hela testnet faucet");
  }

  console.log("\n📝 Compiling contracts...");

  // Get and set appropriate gas price for Hela
  let gasPrice;
  if (chainId === 8668 || chainId === 666888) {
    try {
      const feeData = await hre.ethers.provider.getFeeData();
      const networkGasPrice = feeData.gasPrice;
      
      // Use higher of: network gas price OR minimum 200 Gwei for Hela
      const minimumHelaGas = hre.ethers.parseUnits("200", "gwei"); // 200 Gwei minimum
      gasPrice = networkGasPrice && networkGasPrice > minimumHelaGas 
        ? networkGasPrice 
        : minimumHelaGas;
        
      console.log("⛽ Network gas price:", hre.ethers.formatUnits(networkGasPrice || 0, "gwei"), "Gwei");
      console.log("⛽ Using gas price:", hre.ethers.formatUnits(gasPrice, "gwei"), "Gwei");
    } catch (error) {
      // Fallback to high gas price for Hela
      gasPrice = hre.ethers.parseUnits("300", "gwei"); // 300 Gwei fallback
      console.log("⚠️ Could not fetch network gas price, using fallback:", hre.ethers.formatUnits(gasPrice, "gwei"), "Gwei");
    }
  }

  // Deploy StudyChain E2L Contract
  console.log("\n🏗️ Deploying StudyChainE2L contract...");
  const StudyChainE2L = await hre.ethers.getContractFactory("StudyChainE2L");
  
  if (isMainnet) {
    console.log("⏳ Deploying to Hela Official Runtime Mainnet...");
  } else if (chainId === 666888) {
    console.log("⏳ Deploying to Hela Official Runtime Testnet...");
  } else {
    console.log("⏳ Deploying to local network...");
  }

  try {
    // Deploy with Hela-optimized settings
    let deploymentOptions = {};
    
    if (chainId === 8668 || chainId === 666888) {
      deploymentOptions = {
        gasLimit: 30000000, // Hela block gas limit
        gasPrice: gasPrice, // Dynamic gas price (minimum 200 Gwei)
      };
      
      console.log("⚙️ Deployment settings:");
      console.log("• Gas limit:", deploymentOptions.gasLimit.toLocaleString());
      console.log("• Gas price:", hre.ethers.formatUnits(deploymentOptions.gasPrice, "gwei"), "Gwei");
      console.log("• Max cost:", hre.ethers.formatEther(
        BigInt(deploymentOptions.gasLimit) * deploymentOptions.gasPrice
      ), currency);
    }

    const studychain = await StudyChainE2L.deploy(deploymentOptions);

    console.log("⏳ Waiting for deployment confirmation...");
    await studychain.waitForDeployment();

    const deployedAddress = await studychain.getAddress();
    const deploymentTx = studychain.deploymentTransaction();

    console.log("\n" + "🎉".repeat(20));
    console.log("✅ StudyChain E2L deployed successfully to Hela Official Runtime!");
    console.log("📍 Contract Address:", deployedAddress);
    
    if (chainId !== 31337) {
      console.log("🔗 Transaction Hash:", deploymentTx?.hash);
      console.log("⛽ Gas Used:", deploymentTx?.gasLimit?.toString());
      console.log("💰 Gas Price:", hre.ethers.formatUnits(deploymentTx?.gasPrice || 0, "gwei"), "Gwei");
      console.log("🌐 Hela Explorer:", `${explorerUrl}/address/${deployedAddress}`);
      console.log("🔍 Transaction:", `${explorerUrl}/tx/${deploymentTx?.hash}`);
      
      if (isMainnet) {
        console.log("�� MAINNET DEPLOYMENT COMPLETE!");
        console.log("🚀 Your DApp is now LIVE on Hela Official Runtime Mainnet!");
      }
    }

    // Save deployment info
    const deploymentInfo = {
      network: networkName,
      chainId: chainId,
      contractAddress: deployedAddress,
      transactionHash: deploymentTx?.hash || null,
      deployedAt: new Date().toISOString(),
      deployer: deployer.address,
      gasUsed: deploymentTx?.gasLimit?.toString() || null,
      gasPrice: deploymentTx?.gasPrice ? hre.ethers.formatUnits(deploymentTx.gasPrice, "gwei") + " Gwei" : null,
      currency: currency,
      explorer: chainId !== 31337 ? `${explorerUrl}/address/${deployedAddress}` : null,
      isMainnet: isMainnet
    };

    const filename = `deployment-hela-${isMainnet ? 'mainnet' : 'testnet'}-${Date.now()}.json`;
    fs.writeFileSync(filename, JSON.stringify(deploymentInfo, null, 2));

    console.log(`📝 Deployment info saved to ${filename}`);
    console.log("\n🎯 Next Steps:");
    console.log("1. Copy the contract address above");
    console.log("2. Update your frontend hook with this address");
    console.log("3. Add Hela network to MetaMask if needed");
    console.log("4. Your DApp is ready to use! 🚀");
    
  } catch (error) {
    console.error("\n❌ Deployment failed:");
    
    if (error.message.includes("insufficient funds")) {
      if (isMainnet) {
        console.error("💰 Insufficient HLUSD for Hela Official Runtime Mainnet.");
        console.error("🔄 Try testnet first: npm run deploy:hela:testnet");
      } else {
        console.error("💰 Insufficient HLUSD for Hela Official Runtime Testnet.");
        console.error("🚰 Get free HLUSD from Hela testnet faucet");
      }
    } else if (error.message.includes("gas price too low")) {
      console.error("⛽ Gas price still too low for Hela network");
      console.error("💡 Try manual deployment with higher gas:");
      console.error(`npx hardhat run scripts/deploy.js --network ${network}`);
    } else if (error.message.includes("gas")) {
      console.error("⛽ Gas-related error on Hela network");
    } else {
      console.error("📋 Error details:", error.message);
    }
    
    throw error;
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
