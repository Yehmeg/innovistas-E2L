require("@nomicfoundation/hardhat-toolbox");
require("dotenv").config();

/** @type import('hardhat/config').HardhatUserConfig */
module.exports = {
  solidity: {
    version: "0.8.27",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200
      }
    }
  },
  networks: {
    localhost: {
      url: "http://127.0.0.1:8545",
      chainId: 31337
    },
    
    // Hela Official Runtime Testnet - CONSERVATIVE SETTINGS
    helaTestnet: {
      url: "https://testnet-rpc.helachain.com",
      chainId: 666888,
      accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [],
      gas: 25000000, // Reduced gas limit
      gasPrice: 150000000000, // 150 Gwei (reduced from 200)
      timeout: 300000,
    },
    
    helaMainnet: {
      url: "https://mainnet-rpc.helachain.com",
      chainId: 8668,
      accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [],
      gas: 25000000,
      gasPrice: 150000000000,
      timeout: 300000,
    }
  }
};
