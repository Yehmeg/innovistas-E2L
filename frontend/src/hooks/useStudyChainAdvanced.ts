import { useState, useEffect, useCallback, useMemo } from 'react';
import { ethers, BrowserProvider } from 'ethers';

// Contract ABI - Complete interface
const STUDYCHAIN_ABI = [
  // Read functions
  "function profiles(address) view returns (uint128 profileId, uint128 reputationScore, uint64 totalEarnings, uint32 completedGigs, uint32 totalPosts, uint32 lastActivityTime, bool isVerified, string username, string university)",
  "function posts(uint128) view returns (uint128 id, uint64 tipAmount, uint32 likeCount, uint32 timestamp, address author, string title, string content, string ipfsHash, uint8 category, bool isActive)",
  "function gigs(uint128) view returns (uint128 gigId, uint64 payment, uint32 deadline, uint32 createdAt, address client, address freelancer, string title, string description, string deliverableHash, uint8 status, bool isDisputed)",
  "function getUserDashboard(address user) view returns (tuple(uint128 profileId, uint128 reputationScore, uint64 totalEarnings, uint32 completedGigs, uint32 totalPosts, uint32 lastActivityTime, bool isVerified, string username, string university, string[] skills), uint128[], uint128[])",
  "function getRecentPosts(uint8 category, uint256 limit) view returns (uint128[])",
  "function getAvailableGigs(uint256 limit) view returns (uint128[])",
  "function hasLiked(address, uint128) view returns (bool)",
  "function nextPostId() view returns (uint128)",
  "function nextGigId() view returns (uint128)",
  
  // Write functions
  "function registerStudent(string username, string university, string[] skills)",
  "function shareKnowledge(string title, string content, string ipfsHash, uint8 category) returns (uint128)",
  "function appreciateContent(uint128 postId) payable",
  "function postGig(string title, string description, uint32 deadline) payable returns (uint128)",
  "function acceptGig(uint128 gigId)",
  "function submitGigWork(uint128 gigId, string deliverableHash)",
  "function approveGigCompletion(uint128 gigId)",
  
  // Events
  "event ProfileCreated(address indexed user, uint128 indexed profileId, string username, string university)",
  "event ContentShared(uint128 indexed postId, address indexed author, uint8 category, string title)",
  "event ContentAppreciated(address indexed from, address indexed to, uint128 indexed postId, uint256 amount)",
  "event GigPosted(uint128 indexed gigId, address indexed client, string title, uint256 payment)",
  "event GigAccepted(uint128 indexed gigId, address indexed freelancer)",
  "event GigCompleted(uint128 indexed gigId, address indexed freelancer, uint256 payment)"
];

// REPLACE THIS WITH YOUR DEPLOYED CONTRACT ADDRESS
const CONTRACT_ADDRESS = "0xb72bf6476F028185525861ED2FDB695481d87008";

const NETWORK_CONFIG = {
  chainId: 666888,
  chainName: "Hela Official Runtimne Testnet",
  rpcUrl: "testnet-rpc.helachain.com",
  currency: "HLUSD"
};

// Category mappings
const CATEGORIES = [
  'Notes', 'Tutorial', 'Project', 'Research', 
  'Programming', 'Mathematics', 'Science', 'Language'
];

// Interfaces
interface Profile {
  profileId: bigint;
  username: string;
  university: string;
  reputationScore: bigint;
  totalEarnings: bigint;
  totalPosts: number;
  isRegistered: boolean;
  skills: string[];
}

interface Post {
  id: number;
  author: string;
  content: string;
  likes: number;
  tips: number;
  reputation: number;
  comments: number;
  title: string;
  category: number;
  timestamp: number;
  tipAmount: bigint;
  attachmentURL?: string;
}

interface Gig {
  id: number;
  title: string;
  price: number;
  client: string;
  status: string;
  description: string;
  deadline: number;
  gigId: bigint;
  payment: bigint;
  freelancer: string;
  gigStatus: number;
}

export const useStudyChainAdvanced = () => {
  // Connection State
  const [provider, setProvider] = useState<BrowserProvider | null>(null);
  const [signer, setSigner] = useState<any>(null);
  const [contract, setContract] = useState<any>(null);
  const [account, setAccount] = useState<string | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  
  // Data State
  const [profile, setProfile] = useState<Profile | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [gigs, setGigs] = useState<Gig[]>([]);
  const [loading, setLoading] = useState(false);

  // User balance and reputation computed from profile
  const user = useMemo(() => {
    if (!profile || !account) {
      return {
        address: account || "0x0000...0000",
        balance: 0,
        reputation: 0,
        name: "Unknown User",
        bio: "Blockchain learner"
      };
    }

    return {
      address: account,
      balance: Number(ethers.formatEther(profile.totalEarnings)),
      reputation: Number(profile.reputationScore) / 10, // Assuming contract stores as 0-50, display as 0-5.0
      name: profile.username || "Anonymous User", 
      bio: `Student at ${profile.university}. Reputation: ${Number(profile.reputationScore)}`
    };
  }, [profile, account]);

  // Connect to MetaMask
  const connectWallet = useCallback(async (connect: boolean = true) => {
    if (!connect) {
      // Disconnect
      setProvider(null);
      setSigner(null);
      setContract(null);
      setAccount(null);
      setIsConnected(false);
      setProfile(null);
      setPosts([]);
      setGigs([]);
      return;
    }

    if (!window.ethereum) {
      alert('Please install MetaMask!');
      return;
    }

    setIsConnecting(true);
    
    try {
      // Request account access
      await window.ethereum.request({ method: 'eth_requestAccounts' });
      
      // Create provider and signer
      const web3Provider = new BrowserProvider(window.ethereum);
      const web3Signer = await web3Provider.getSigner();
      const userAccount = await web3Signer.getAddress();
      
      // Check if on correct network
      const network = await web3Provider.getNetwork();
      if (Number(network.chainId) !== NETWORK_CONFIG.chainId) {
        try {
          await window.ethereum.request({
            method: 'wallet_switchEthereumChain',
            params: [{ chainId: `0x${NETWORK_CONFIG.chainId.toString(16)}` }],
          });
        } catch (error: any) {
          if (error.code === 4902) {
            // Network not added, add it
            await window.ethereum.request({
              method: 'wallet_addEthereumChain',
              params: [{
                chainId: `0x${NETWORK_CONFIG.chainId.toString(16)}`,
                chainName: NETWORK_CONFIG.chainName,
                rpcUrls: [NETWORK_CONFIG.rpcUrl],
                nativeCurrency: {
                  name: NETWORK_CONFIG.currency,
                  symbol: NETWORK_CONFIG.currency,
                  decimals: 18,
                },
              }],
            });
          }
        }
      }
      
      // Create contract instance
      const contractInstance = new ethers.Contract(CONTRACT_ADDRESS, STUDYCHAIN_ABI, web3Signer);
      
      // Update state
      setProvider(web3Provider);
      setSigner(web3Signer);
      setContract(contractInstance);
      setAccount(userAccount);
      setIsConnected(true);
      
      console.log('✅ Wallet connected:', userAccount);
      console.log('📍 Contract address:', CONTRACT_ADDRESS);
      
    } catch (error) {
      console.error('Failed to connect wallet:', error);
      alert('Failed to connect wallet. Make sure you have MetaMask installed and local blockchain running.');
    }
    
    setIsConnecting(false);
  }, []);

  // Load user profile
  const loadProfile = useCallback(async () => {
    if (!contract || !account) return;
    
    try {
      console.log('🔍 Loading profile for:', account);
      const profileData = await contract.profiles(account);
      
      // Get user dashboard for skills
      let skills: string[] = [];
      try {
        const dashboardData = await contract.getUserDashboard(account);
        skills = dashboardData[0][9]; // Skills are at index 9 in the tuple
      } catch (error) {
        console.log('No dashboard data yet');
      }

      setProfile({
        profileId: profileData[0],
        reputationScore: profileData[1],
        totalEarnings: profileData[2],
        totalPosts: Number(profileData[4]),
        username: profileData[7],
        university: profileData[8],
        isRegistered: profileData[0] > 0n,
        skills: skills
      });

      console.log('✅ Profile loaded:', {
        isRegistered: profileData[0] > 0n,
        username: profileData[7],
        university: profileData[8],
        reputation: profileData[1].toString(),
        posts: Number(profileData[4])
      });
      
    } catch (error) {
      console.error('Failed to load profile:', error);
      // Set default empty profile
      setProfile({
        profileId: 0n,
        username: '',
        university: '',
        reputationScore: 0n,
        totalEarnings: 0n,
        totalPosts: 0,
        isRegistered: false,
        skills: []
      });
    }
  }, [contract, account]);

  // Load posts from blockchain
  const loadPosts = useCallback(async () => {
    if (!contract) return;
    
    try {
      console.log('🔍 Loading posts from blockchain...');
      
      // Get recent posts for all categories (0-7)
      const allRecentPosts: bigint[] = [];
      for (let category = 0; category < 8; category++) {
        try {
          const categoryPosts = await contract.getRecentPosts(category, 5);
          allRecentPosts.push(...categoryPosts);
        } catch (error) {
          console.log(`No posts in category ${category}`);
        }
      }

      // Remove duplicates and get post details
      const uniquePostIds = [...new Set(allRecentPosts.map(id => id.toString()))];
      
      const postPromises = uniquePostIds.map(async (postIdStr) => {
        try {
          const postId = BigInt(postIdStr);
          if (postId === 0n) return null;
          
          const postData = await contract.posts(postId);
          
          // Skip inactive posts
          if (!postData[9]) return null;
          
          return {
            id: Number(postId),
            title: postData[5] || 'Untitled',
            content: postData[6] || 'No content',
            author: postData[4],
            likes: Number(postData[2]),
            tips: 0, // We'll calculate from tipAmount
            reputation: 4.5, // Default, will be updated from profile
            comments: Math.floor(Math.random() * 10), // Mock for now
            category: Number(postData[8]),
            timestamp: Number(postData[3]),
            tipAmount: postData[1],
            attachmentURL: postData[7] ? `https://via.placeholder.com/600x400?text=${encodeURIComponent(postData[5] || 'Study Notes')}` : undefined
          };
        } catch (error) {
          console.log(`Error loading post ${postIdStr}:`, error);
          return null;
        }
      });
      
      const loadedPosts = (await Promise.all(postPromises))
        .filter(post => post !== null)
        .sort((a, b) => b!.timestamp - a!.timestamp) as Post[];
      
      console.log('✅ Loaded posts:', loadedPosts.length);
      setPosts(loadedPosts);
      
    } catch (error) {
      console.error('Failed to load posts:', error);
      setPosts([]);
    }
  }, [contract]);

  // Load gigs from blockchain
  const loadGigs = useCallback(async () => {
    if (!contract) return;
    
    try {
      console.log('🔍 Loading gigs from blockchain...');
      const availableGigIds = await contract.getAvailableGigs(20);
      
      const gigPromises = availableGigIds.map(async (gigId: bigint) => {
        try {
          if (gigId === 0n) return null;
          
          const gigData = await contract.gigs(gigId);
          
          const statusNames = ['Open', 'Assigned', 'Submitted', 'Completed', 'Disputed', 'Cancelled'];
          
          return {
            id: Number(gigId),
            gigId: gigId,
            title: gigData[6],
            description: gigData[7],
            price: Number(ethers.formatEther(gigData[1])),
            payment: gigData[1],
            client: gigData[4],
            freelancer: gigData[5],
            deadline: Number(gigData[2]),
            status: statusNames[Number(gigData[9])] || 'Open',
            gigStatus: Number(gigData[9])
          };
        } catch (error) {
          console.log(`Error loading gig ${gigId.toString()}:`, error);
          return null;
        }
      });
      
      const loadedGigs = (await Promise.all(gigPromises))
        .filter(gig => gig !== null) as Gig[];
      
      console.log('✅ Loaded gigs:', loadedGigs.length);
      setGigs(loadedGigs);
      
    } catch (error) {
      console.error('Failed to load gigs:', error);
      setGigs([]);
    }
  }, [contract]);

  // Register student on blockchain
  const registerStudent = useCallback(async (username: string, university: string, skillsArray: string[]) => {
    if (!contract) throw new Error('Contract not connected');
    
    setLoading(true);
    try {
      console.log('📝 Registering student:', { username, university, skills: skillsArray });
      
      const tx = await contract.registerStudent(username, university, skillsArray);
      console.log('⏳ Transaction sent:', tx.hash);
      
      await tx.wait();
      console.log('✅ Registration confirmed');
      
      // Reload profile after registration
      await loadProfile();
      
    } catch (error: any) {
      console.error('Registration failed:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  }, [contract, loadProfile]);

  // Create post on blockchain
  const createPost = useCallback(async (title: string, content: string, category: number) => {
    if (!contract) throw new Error('Contract not connected');
    
    setLoading(true);
    try {
      console.log('📝 Creating post:', { title, content, category });
      
      const tx = await contract.shareKnowledge(title, content, '', category);
      console.log('⏳ Transaction sent:', tx.hash);
      
      await tx.wait();
      console.log('✅ Post created');
      
      // Reload posts and profile
      await loadPosts();
      await loadProfile();
      
    } catch (error: any) {
      console.error('Post creation failed:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  }, [contract, loadPosts, loadProfile]);

  // Tip post on blockchain
  const tipPost = useCallback(async (postId: number, amount: number) => {
    if (!contract) throw new Error('Contract not connected');
    
    try {
      console.log('💰 Sending tip:', { postId, amount });
      
      const tx = await contract.appreciateContent(BigInt(postId), {
        value: ethers.parseEther(amount.toString())
      });
      console.log('⏳ Transaction sent:', tx.hash);
      
      await tx.wait();
      console.log('✅ Tip sent');
      
      // Reload posts and profile
      await loadPosts();
      await loadProfile();
      
    } catch (error: any) {
      console.error('Tip failed:', error);
      throw error;
    }
  }, [contract, loadPosts, loadProfile]);

  // Create gig on blockchain
  const createGig = useCallback(async (title: string, description: string, deadline: number, payment: string) => {
    if (!contract) throw new Error('Contract not connected');
    
    setLoading(true);
    try {
      console.log('�� Creating gig:', { title, description, deadline, payment });
      
      const tx = await contract.postGig(title, description, deadline, {
        value: ethers.parseEther(payment)
      });
      console.log('⏳ Transaction sent:', tx.hash);
      
      await tx.wait();
      console.log('✅ Gig created');
      
      // Reload gigs
      await loadGigs();
      
    } catch (error: any) {
      console.error('Gig creation failed:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  }, [contract, loadGigs]);

  // Accept gig on blockchain
  const acceptGig = useCallback(async (gigId: number) => {
    if (!contract) throw new Error('Contract not connected');
    
    try {
      console.log('✋ Accepting gig:', gigId);
      
      const tx = await contract.acceptGig(BigInt(gigId));
      console.log('⏳ Transaction sent:', tx.hash);
      
      await tx.wait();
      console.log('✅ Gig accepted');
      
      // Reload gigs
      await loadGigs();
      
    } catch (error: any) {
      console.error('Gig acceptance failed:', error);
      throw error;
    }
  }, [contract, loadGigs]);

  // Load data when connected
  useEffect(() => {
    if (isConnected && contract && account) {
      console.log('🔄 Loading all data...');
      loadProfile();
      loadPosts();
      loadGigs();
    }
  }, [isConnected, contract, account, loadProfile, loadPosts, loadGigs]);

  // Auto-connect on page load if previously connected
  useEffect(() => {
    if (window.ethereum) {
      window.ethereum.request({ method: 'eth_accounts' })
        .then((accounts: string[]) => {
          if (accounts.length > 0) {
            connectWallet(true);
          }
        })
        .catch(console.error);
    }
  }, [connectWallet]);

  return {
    // Connection state
    isConnected,
    isConnecting,
    account,
    provider,
    
    // User data (formatted for your existing UI)
    user,
    profile,
    posts,
    gigs,
    loading,
    
    // Actions
    connectWallet,
    registerStudent,
    createPost,
    tipPost,
    createGig,
    acceptGig,
    
    // Reload functions
    loadProfile,
    loadPosts,
    loadGigs,
    
    // Utilities
    CATEGORIES,
    CONTRACT_ADDRESS
  };
};

// TypeScript declarations
declare global {
  interface Window {
    ethereum?: any;
  }
}
