import { useState, useCallback } from 'react';
import { ethers, BrowserProvider } from 'ethers';

// �� YOUR LIVE HELA TESTNET CONTRACT ADDRESS
const CONTRACT_ADDRESS = "0xb72bf6476F028185525861ED2FDB695481d87008";

// HeLa Official Runtime Testnet Configuration
const HELA_TESTNET_CONFIG = {
  chainId: 666888, // 0xa2d08 in hex
  chainName: "Hela Official Runtime Testnet",
  rpcUrl: "https://testnet-rpc.helachain.com",
  currency: "HLUSD",
  decimals: 18,
  blockExplorerUrl: "https://testnet-blockexplorer.helachain.com"
};

export const useStudyChainHeLa = () => {
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [account, setAccount] = useState<string | null>(null);

  const connectWallet = useCallback(async (connect: boolean = true) => {
    if (!connect) {
      setIsConnected(false);
      setAccount(null);
      return;
    }

    setIsConnecting(true);
    
    try {
      if (!window.ethereum) {
        alert('Please install MetaMask to connect to HeLa blockchain!');
        return;
      }

      console.log('🔗 Connecting to HeLa Official Runtime Testnet...');

      const web3Provider = new BrowserProvider(window.ethereum);
      const network = await web3Provider.getNetwork();
      
      console.log('Current network chainId:', Number(network.chainId));
      console.log('Expected HeLa chainId:', HELA_TESTNET_CONFIG.chainId);
      
      // Check if on HeLa testnet
      if (Number(network.chainId) !== HELA_TESTNET_CONFIG.chainId) {
        try {
          console.log('🔄 Switching to HeLa Official Runtime Testnet...');
          
          await window.ethereum.request({
            method: 'wallet_switchEthereumChain',
            params: [{ 
              chainId: `0x${HELA_TESTNET_CONFIG.chainId.toString(16)}` // 0xa2d08
            }],
          });
          
        } catch (switchError: any) {
          console.log('Network not found, adding HeLa testnet...', switchError);
          
          if (switchError.code === 4902) {
            try {
              await window.ethereum.request({
                method: 'wallet_addEthereumChain',
                params: [{
                  chainId: `0x${HELA_TESTNET_CONFIG.chainId.toString(16)}`,
                  chainName: HELA_TESTNET_CONFIG.chainName,
                  rpcUrls: [HELA_TESTNET_CONFIG.rpcUrl],
                  nativeCurrency: {
                    name: HELA_TESTNET_CONFIG.currency,
                    symbol: HELA_TESTNET_CONFIG.currency,
                    decimals: HELA_TESTNET_CONFIG.decimals,
                  },
                  blockExplorerUrls: [HELA_TESTNET_CONFIG.blockExplorerUrl]
                }],
              });
              
              console.log('✅ HeLa testnet added to MetaMask');
              
            } catch (addError) {
              console.error('❌ Failed to add HeLa network:', addError);
              throw addError;
            }
          } else {
            throw switchError;
          }
        }
      }

      // Get signer after ensuring correct network
      const signer = await web3Provider.getSigner();
      const address = await signer.getAddress();
      
      setAccount(address);
      setIsConnected(true);
      
      console.log("✅ Successfully connected to HeLa Official Runtime Testnet!");
      console.log("📍 Your Live Contract:", CONTRACT_ADDRESS);
      console.log("👤 Your Address:", address);
      
    } catch (error) {
      console.error('❌ HeLa connection failed:', error);
      alert(`Failed to connect to HeLa: ${error.message}`);
    } finally {
      setIsConnecting(false);
    }
  }, []);

  return {
    isConnected,
    isConnecting,
    account,
    connectWallet,
    CONTRACT_ADDRESS,
    HELA_TESTNET_CONFIG,
    networkName: "HeLa Official Runtime Testnet",
    isRealBlockchain: true
  };
};
