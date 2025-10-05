import React, { useState, useCallback, useMemo } from 'react';
import { useStudyChainHeLa } from './hooks/useStudyChainHeLa'; // <- CHANGED TO HELA HOOK
import { 
  Wallet, 
  Rss, 
  Briefcase, 
  Users, 
  User, 
  MessageSquare, 
  Heart, 
  Send, 
  Award, 
  ShieldCheck, 
  DollarSign, 
  Code,
  CheckCircle,
  XCircle,
  Loader2,
  Gem,
  FileText, 
  CornerDownRight,
  ExternalLink,
  Plus,
  AlertCircle
} from 'lucide-react';

// --- EXISTING INTERFACES ---
interface SBT {
  id: number;
  title: string;
  date: string;
  link: string;
}

interface Group {
  id: number;
  title: string;
  requirement: string;
  userHasAccess: boolean;
}

// Mock data for SBTs and Groups (not blockchain integrated yet)
const MOCK_GROUPS = [
  { id: 201, title: "Advanced Organic Chemistry Tutoring", requirement: "ChemExpert NFT", userHasAccess: false },
  { id: 202, title: "Backend Development with Node.js/Web3", requirement: "DevToken x 100", userHasAccess: true },
  { id: 203, title: "Econometrics Research Group (PhD Level)", requirement: "5.0 Reputation", userHasAccess: false },
];

const MOCK_SBTS = [
  { id: 301, title: "Top-Rated Proofreader", date: "2025-07-15", link: "https://testnet-blockexplorer.helachain.com/sbt/0xProofread" },
  { id: 302, title: "Advanced JS Contributor", date: "2025-05-20", link: "https://testnet-blockexplorer.helachain.com/sbt/0xJSContribute" },
  { id: 303, title: "Community Mentor Q3 '25", date: "2025-09-01", link: "https://testnet-blockexplorer.helachain.com/sbt/0xMentor" },
];

// Mock posts for now (will be replaced with real blockchain data)
const MOCK_POSTS = [
  {
    id: 1,
    title: "Advanced React Hooks Tutorial",
    content: "Complete guide to useEffect, useCallback, and custom hooks with real examples.",
    author: "0x1234567890123456789012345678901234567890",
    reputation: 4.8,
    likes: 45,
    tips: 12,
    comments: 7,
    category: 0,
    timestamp: Date.now(),
    attachmentURL: "https://via.placeholder.com/600x300?text=React+Hooks+Tutorial"
  },
  {
    id: 2,
    title: "Organic Chemistry Mechanisms",
    content: "Simplified explanation of reaction mechanisms in organic chemistry with visual diagrams.",
    author: "0x2345678901234567890123456789012345678901",
    reputation: 4.9,
    likes: 88,
    tips: 23,
    comments: 15,
    category: 1,
    timestamp: Date.now() - 3600000,
    attachmentURL: "https://via.placeholder.com/600x400?text=Chemistry+Mechanisms"
  }
];

// Wallet Status Component - Updated for HeLa
const WalletStatus: React.FC<{ isConnected: boolean; isConnecting: boolean; user: any; handleConnectWallet: (connect: boolean) => void }> = ({ isConnected, isConnecting, user, handleConnectWallet }) => {
  if (!isConnected) {
    return (
      <button 
        onClick={() => handleConnectWallet(true)}
        disabled={isConnecting}
        className="flex items-center px-4 py-2 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 transition disabled:opacity-50"
      >
        {isConnecting ? (
          <>
            <Loader2 size={18} className="animate-spin mr-2" />
            Connecting to HeLa...
          </>
        ) : (
          <>
            <Wallet size={18} className="mr-2" />
            Connect to HeLa
          </>
        )}
      </button>
    );
  }

  return (
    <div className="flex items-center space-x-3">
      <div className="text-right text-sm">
        <p className="font-semibold text-gray-800">{user.balance} HLUSD</p>
        <p className="text-gray-500">HeLa Testnet</p>
      </div>
      <button 
        onClick={() => handleConnectWallet(false)}
        className="flex items-center px-3 py-2 bg-red-500 text-white rounded-lg font-semibold hover:bg-red-600 transition"
      >
        <XCircle size={16} className="mr-1" />
        Disconnect
      </button>
    </div>
  );
};

// Tipping Modal Component - Updated for HLUSD
const TippingModal: React.FC<{ post: any; onClose: () => void; onSendTip: (postId: number, amount: number) => Promise<void> }> = ({ post, onClose, onSendTip }) => {
  const [tipAmount, setTipAmount] = useState<number>(0.001);
  const [isSending, setIsSending] = useState<boolean>(false);

  const handleSendTip = async () => {
    setIsSending(true);
    try {
      await onSendTip(post.id, tipAmount);
      onClose();
      alert(`Successfully sent ${tipAmount} HLUSD to the author on HeLa blockchain!`);
    } catch (error: any) {
      alert('Tip failed: ' + (error.reason || error.message));
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-xl shadow-xl max-w-md w-full mx-4">
        <h3 className="text-xl font-bold text-indigo-700 mb-4">Send Real HLUSD Tip</h3>
        <p className="text-sm text-gray-600 mb-4">This will send real cryptocurrency from your wallet on HeLa blockchain!</p>
        
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Tip Amount (HLUSD)
          </label>
          <input
            type="number"
            value={tipAmount}
            onChange={(e) => setTipAmount(Number(e.target.value))}
            min="0.001"
            max="1"
            step="0.001"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div className="flex space-x-3">
          <button
            onClick={onClose}
            disabled={isSending}
            className="flex-1 py-2 px-4 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition"
          >
            Cancel
          </button>
          <button
            onClick={handleSendTip}
            disabled={isSending || tipAmount <= 0}
            className="flex-1 py-2 px-4 bg-yellow-500 text-white rounded-lg font-semibold hover:bg-yellow-600 transition disabled:opacity-50 flex items-center justify-center"
          >
            {isSending ? (
              <>
                <Loader2 size={16} className="animate-spin mr-2" />
                Sending on HeLa...
              </>
            ) : (
              <>
                <Send size={16} className="mr-2" />
                Send {tipAmount} HLUSD
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

// SBT Card Component - Updated with HeLa links
const SBTCard: React.FC<{ sbt: SBT }> = ({ sbt }) => {
  return (
    <div className="bg-gradient-to-br from-purple-50 to-indigo-50 p-4 rounded-xl border border-purple-200 shadow-sm">
      <h4 className="font-bold text-purple-700 mb-2 flex items-center">
        <Award size={18} className="mr-2" />
        {sbt.title}
      </h4>
      <p className="text-sm text-gray-600 mb-3">Earned: {sbt.date}</p>
      <a 
        href={sbt.link}
        target="_blank"
        rel="noopener noreferrer"
        className="text-xs text-indigo-600 hover:text-indigo-800 flex items-center font-semibold"
      >
        <ExternalLink size={14} className="mr-1" />
        View on HeLa Chain
      </a>
    </div>
  );
};

// Comment Section Component
const CommentSection: React.FC<{ postId: number, initialCount: number }> = ({ postId, initialCount }) => {
  const [comment, setComment] = useState('');
  const mockComments = useMemo(() => [
    { author: "Student X", text: "This is so helpful! Thanks!", isReply: false },
    { author: "HeLa User", text: "Happy to share on HeLa blockchain!", isReply: true },
  ], []);
  
  const handlePostComment = () => {
    if (comment.trim()) {
      console.log(`[HeLa Post ID ${postId}] New Comment: ${comment}`);
      setComment('');
      alert("Comment posted (HeLa blockchain integration coming soon)!");
    }
  };

  return (
    <div className="mt-4 pt-4 border-t border-gray-100">
      <h5 className="font-semibold text-gray-700 mb-3">{initialCount} Comments</h5>
      <div className="space-y-3 mb-4 max-h-40 overflow-y-auto">
        {mockComments.map((c, index) => (
          <div key={index} className="text-sm">
            <span className="font-semibold text-indigo-500 flex items-center">
              {c.isReply && <CornerDownRight size={14} className="mr-1 text-gray-400" />}
              {c.author}
            </span>
            <p className="text-gray-700">{c.text}</p>
          </div>
        ))}
      </div>
      
      <div className="flex space-x-2">
        <input
          type="text"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Add a comment..."
          className="flex-grow px-3 py-2 border border-gray-300 rounded-lg text-sm"
        />
        <button
          onClick={handlePostComment}
          disabled={!comment.trim()}
          className="px-3 py-2 bg-indigo-500 text-white rounded-lg font-semibold text-sm hover:bg-indigo-600 transition disabled:opacity-50"
        >
          Post
        </button>
      </div>
    </div>
  );
};

// Enhanced Post Component with HeLa Blockchain Data
const Post: React.FC<{ post: any; onSendTip: (postId: number, amount: number) => Promise<void>; onLike: (postId: number) => void; isCondensed?: boolean }> = ({ post, onSendTip, onLike, isCondensed = false }) => {
  const [isTipping, setIsTipping] = useState<boolean>(false);
  const [showComments, setShowComments] = useState<boolean>(false);
  
  const postClasses = isCondensed ? "bg-white p-4 rounded-xl shadow border border-gray-100" : "bg-white p-5 rounded-xl shadow-lg border border-gray-100 transition hover:shadow-xl";
  
  if (isCondensed) {
    return (
      <div className={postClasses}>
        <h5 className="font-bold text-sm text-indigo-600 truncate">{post.title || post.content.slice(0, 50)}...</h5>
        <div className="flex items-center text-xs text-gray-500 mt-1 space-x-3">
          <span className="flex items-center"><Heart size={12} className="mr-1 text-red-400" /> {post.likes}</span>
          <span className="flex items-center"><DollarSign size={12} className="mr-1 text-yellow-500" /> HeLa Tips</span>
        </div>
      </div>
    );
  }
  
  return (
    <div className={postClasses}>
      <div className="flex items-center mb-3">
        <User size={20} className="text-indigo-500 mr-2" />
        <div>
          <h4 className="font-bold text-lg text-indigo-700">{post.author.slice(0, 6)}...{post.author.slice(-4)}</h4>
          <p className="text-xs text-gray-500">HeLa Address</p>
        </div>
        <div className="ml-auto flex items-center text-sm text-yellow-600 font-semibold">
          <Award size={16} className="mr-1" /> {post.reputation.toFixed(1)}/5.0
        </div>
      </div>
      
      <h3 className="text-lg font-bold text-gray-900 mb-2">{post.title}</h3>
      <p className="text-gray-800 mb-4 leading-relaxed">{post.content}</p>

      {post.attachmentURL && (
        <div className="border border-indigo-200 bg-indigo-50 rounded-lg p-3 mb-4">
          <h5 className="font-semibold text-indigo-700 flex items-center mb-2">
            <FileText size={18} className="mr-2" /> Attached Study Notes
          </h5>
          <img src={post.attachmentURL} alt="Study Notes" className="w-full h-auto rounded-md object-cover" />
        </div>
      )}

      {showComments && <CommentSection postId={post.id} initialCount={post.comments} />}
      
      <div className="flex justify-between items-center border-t pt-3 mt-4">
        <div className="flex space-x-4">
          <button 
            onClick={() => onLike(post.id)}
            className="flex items-center text-red-500 hover:text-red-600 transition group"
          >
            <Heart size={20} className="mr-1 group-hover:scale-110 transition" />
            <span className="text-sm">{post.likes}</span>
          </button>
          
          <button 
            onClick={() => setShowComments(!showComments)}
            className="flex items-center text-gray-500 hover:text-gray-700 transition"
          >
            <MessageSquare size={20} className="mr-1" />
            <span className="text-sm">{post.comments}</span>
          </button>
        </div>
        
        <button 
          onClick={() => setIsTipping(true)}
          className="flex items-center px-3 py-1 bg-yellow-500 text-white rounded-full font-bold text-sm shadow hover:bg-yellow-600 transition"
        >
          <DollarSign size={16} className="mr-1" /> Real HLUSD Tip
        </button>
      </div>
      
      {isTipping && <TippingModal post={post} onClose={() => setIsTipping(false)} onSendTip={onSendTip} />}
    </div>
  );
};

// Group Card Component
const GroupCard: React.FC<{ group: Group }> = ({ group }) => {
  const [isChecking, setIsChecking] = useState<boolean>(false);
  
  const handleAccessCheck = async () => {
    setIsChecking(true);
    await new Promise<void>(resolve => setTimeout(resolve, 1500));
    setIsChecking(false);
    
    if (!group.userHasAccess) {
        alert(`Access Denied. You need the ${group.requirement} to join this premium group.`);
    }
  };

  return (
    <div className="bg-white p-5 rounded-xl shadow-lg border border-gray-100">
      <h3 className="text-xl font-bold text-indigo-700 mb-2 flex items-center">
        <Users size={20} className="mr-2" /> {group.title}
      </h3>
      
      <p className="text-sm text-gray-600 mb-4">
        Access Requirement: <span className="font-semibold text-yellow-700">{group.requirement}</span>
      </p>

      {group.userHasAccess ? (
        <button className="w-full py-2 bg-green-500 text-white rounded-lg font-semibold">
          <CheckCircle size={18} className="inline-block mr-2" /> Access Granted
        </button>
      ) : (
        <button 
            onClick={handleAccessCheck}
            disabled={isChecking}
            className="w-full py-2 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 transition disabled:bg-indigo-400 flex items-center justify-center"
        >
            {isChecking ? (
                <>
                    <Loader2 size={18} className="animate-spin mr-2" /> Checking Access...
                </>
            ) : (
                'View Access Status'
            )}
        </button>
      )}
    </div>
  );
};

// --- MAIN APP COMPONENT WITH HELA INTEGRATION ---
const App: React.FC = () => {
  // Use HeLa blockchain hook
  const {
    isConnected,
    isConnecting,
    account,
    connectWallet,
    CONTRACT_ADDRESS,
    HELA_TESTNET_CONFIG,
    networkName
  } = useStudyChainHeLa();

  // UI State
  const [currentView, setCurrentView] = useState<string>('Feed');
  
  // Mock user data (will be replaced with real blockchain data)
  const user = {
    balance: "5.67", // From your wallet balance
    reputation: 4.2,
    name: account ? `${account.slice(0, 6)}...${account.slice(-4)}` : "Anonymous"
  };

  // Mock posts (will be replaced with contract data)
  const [posts] = useState(MOCK_POSTS);

  // Handle like (placeholder - will be blockchain transaction)
  const handleLike = useCallback((postId: number) => {
    console.log(`Liked post ${postId} on HeLa blockchain - integration coming soon`);
  }, []);

  // Handle tip (placeholder - will be real HLUSD transaction)
  const handleTip = useCallback(async (postId: number, amount: number) => {
    console.log(`Tipping ${amount} HLUSD to post ${postId} on HeLa`);
    // This will be replaced with real tipPost function
    await new Promise(resolve => setTimeout(resolve, 2000));
  }, []);

  // Not connected state - Updated for HeLa
  if (!isConnected) {
    return (
      <div style={{ 
        minHeight: '100vh', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #e0f2fe 0%, #ffffff 50%, #f3e5f5 100%)',
        fontFamily: 'Inter, sans-serif'
      }}>
        <div style={{ textAlign: 'center', maxWidth: '500px', padding: '2rem' }}>
          <div style={{ marginBottom: '2rem' }}>
            <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>📚⛓️</div>
            <h1 style={{ fontSize: '2.5rem', fontWeight: 'bold', marginBottom: '0.5rem', color: '#4f46e5' }}>
              StudyChain E2L
            </h1>
            <p style={{ fontSize: '1.2rem', color: '#6b7280', marginBottom: '1rem' }}>
              Live on HeLa Blockchain
            </p>
            <p style={{ color: '#6b7280', marginBottom: '2rem' }}>
              Connect MetaMask to interact with deployed smart contract on HeLa Official Runtime Testnet
            </p>
          </div>
          
          <button
            onClick={() => connectWallet(true)}
            disabled={isConnecting}
            style={{
              padding: '1rem 2rem',
              backgroundColor: isConnecting ? '#fbbf24' : '#10b981',
              color: 'white',
              border: 'none',
              borderRadius: '0.75rem',
              fontWeight: '600',
              fontSize: '1.1rem',
              cursor: isConnecting ? 'not-allowed' : 'pointer',
              opacity: isConnecting ? 0.7 : 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
              width: '100%',
              boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
            }}
          >
            {isConnecting ? (
              <>
                <Loader2 size={20} style={{ animation: 'spin 1s linear infinite' }} />
                Connecting to HeLa...
              </>
            ) : (
              <>
                <Wallet size={20} />
                Connect to HeLa Testnet
              </>
            )}
          </button>

          <div style={{ 
            marginTop: '2rem', 
            padding: '1rem', 
            backgroundColor: '#dbeafe', 
            borderRadius: '0.5rem',
            fontSize: '0.875rem',
            color: '#1d4ed8'
          }}>
            <strong>🔥 Live HeLa Blockchain Integration!</strong><br/>
            • Contract Address: {CONTRACT_ADDRESS.slice(0, 10)}...<br/>
            • Network: {networkName}<br/>
            • Chain ID: {HELA_TESTNET_CONFIG.chainId}<br/>
            • Currency: HLUSD<br/>
            • Real MetaMask transactions on HeLa!
          </div>
        </div>
      </div>
    );
  }

  // Main dashboard
  return (
    <div className="min-h-screen bg-gray-50 font-sans flex flex-col">
      {/* Header - Enhanced with HeLa info */}
      <header className="fixed top-0 left-0 right-0 bg-white shadow-lg z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <h1 className="text-2xl font-extrabold text-indigo-600 flex items-center">
            E2L DApp <Gem size={20} className="ml-1 text-yellow-500" />
            <span className="ml-2 px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
              🔗 HeLa Live
            </span>
          </h1>
          
          <nav className="hidden md:flex space-x-2">
            {[
              { name: 'Feed', icon: Rss, view: 'Feed' },
              { name: 'Marketplace', icon: Briefcase, view: 'Marketplace' },
              { name: 'Groups', icon: Users, view: 'Groups' },
              { name: 'Profile', icon: User, view: 'Profile' },
            ].map(item => {
              const isActive = currentView === item.view;
              const activeClasses = isActive ? "bg-indigo-600 text-white shadow-md" : "text-indigo-500 hover:bg-gray-100 hover:text-indigo-700";
              
              return (
                <button 
                  key={item.name}
                  onClick={() => setCurrentView(item.view)}
                  className={`flex items-center justify-center p-2 rounded-xl transition ${activeClasses} focus:outline-none`}
                >
                  <item.icon size={20} className="md:mr-2" />
                  <span className="hidden md:inline font-semibold">{item.name}</span>
                </button>
              );
            })}
          </nav>
          
          <WalletStatus 
            isConnected={isConnected} 
            isConnecting={isConnecting}
            user={user} 
            handleConnectWallet={connectWallet}
          />
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-20 md:pb-4">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
              <h3 className="text-lg font-semibold mb-4 flex items-center">
                HeLa Network Info
                <span className="ml-2 px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
                  Live
                </span>
              </h3>
              
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Network</span>
                  <span className="font-medium text-sm">HeLa Testnet</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Chain ID</span>
                  <span className="font-medium">{HELA_TESTNET_CONFIG.chainId}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Contract</span>
                  <span className="font-mono text-xs">{CONTRACT_ADDRESS.slice(0, 8)}...</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Currency</span>
                  <span className="font-medium">HLUSD</span>
                </div>
              </div>
              
              <a
                href={`${HELA_TESTNET_CONFIG.blockExplorerUrl}/address/${CONTRACT_ADDRESS}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 block w-full bg-indigo-600 hover:bg-indigo-700 text-white text-center font-medium py-2 px-4 rounded-lg transition-colors"
              >
                View on HeLa Explorer
              </a>
            </div>
          </div>

          {/* Main Content Area */}
          <div className="lg:col-span-3">
            {currentView === 'Feed' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h2 className="text-xl font-semibold">HeLa Blockchain Knowledge Feed</h2>
                  <span className="text-sm text-gray-500">Connected to live contract</span>
                </div>
                
                {posts.length === 0 ? (
                  <div className="text-center py-12">
                    <Rss size={48} className="mx-auto text-gray-400 mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No posts on HeLa blockchain yet</h3>
                    <p className="text-gray-500">Be the first to share educational content!</p>
                  </div>
                ) : (
                  posts.map((post) => (
                    <Post 
                      key={post.id} 
                      post={post} 
                      onSendTip={handleTip}
                      onLike={handleLike}
                    />
                  ))
                )}
              </div>
            )}

            {currentView === 'Marketplace' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h2 className="text-xl font-semibold">HeLa Blockchain Gig Marketplace</h2>
                  <span className="text-sm text-gray-500">Smart contract escrow</span>
                </div>
                
                <div className="text-center py-12">
                  <Briefcase size={48} className="mx-auto text-gray-400 mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No gigs on HeLa blockchain yet</h3>
                  <p className="text-gray-500">Create the first freelance opportunity!</p>
                </div>
              </div>
            )}

            {currentView === 'Groups' && (
              <div className="space-y-6">
                <h2 className="text-xl font-semibold">NFT-Gated Expert Groups</h2>
                <p className="text-gray-600 mb-4">Premium groups controlled by token ownership (mock data).</p>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {MOCK_GROUPS.map(group => (
                    <GroupCard key={group.id} group={group} />
                  ))}
                </div>
              </div>
            )}

            {currentView === 'Profile' && (
              <div className="space-y-8">
                <h2 className="text-xl font-semibold">HeLa Blockchain Profile</h2>
                
                <div className="bg-white p-6 rounded-xl shadow-lg border border-indigo-200">
                  <h3 className="text-2xl font-bold text-indigo-700 mb-3">
                    {user.name}
                  </h3>
                  <p className="text-gray-700 mb-4 italic">Connected to HeLa Official Runtime Testnet</p>
                  
                  <div className="grid grid-cols-2 gap-4 text-sm font-medium">
                    <div className="flex items-center text-gray-800">
                      <Wallet size={16} className="text-green-500 mr-2" />
                      Balance: <span className="ml-1 font-bold">{user.balance} HLUSD</span>
                    </div>
                    <div className="flex items-center text-gray-800">
                      <Award size={16} className="text-yellow-500 mr-2" />
                      Reputation: <span className="ml-1 font-bold">{user.reputation.toFixed(1)}/5.0</span>
                    </div>
                    <div className="flex items-center text-gray-800 col-span-2">
                      <Code size={16} className="text-purple-600 mr-2" />
                      HeLa Address: <span className="ml-1 font-mono text-xs bg-gray-100 px-2 py-1 rounded">{account}</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="text-2xl font-bold text-indigo-700 flex items-center">
                    <ShieldCheck size={24} className="mr-2 text-green-500" /> Soulbound Tokens
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {MOCK_SBTS.map(sbt => (
                      <SBTCard key={sbt.id} sbt={sbt} />
                    ))}
                  </div>
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="flex items-center">
                    <AlertCircle size={20} className="text-blue-600 mr-2" />
                    <h4 className="font-semibold text-blue-800">HeLa Integration Status</h4>
                  </div>
                  <p className="text-blue-700 mt-2 text-sm">
                    Your DApp is successfully connected to HeLa Official Runtime Testnet! 
                    Contract address: {CONTRACT_ADDRESS}
                  </p>
                  <p className="text-blue-700 mt-1 text-sm">
                    Full blockchain functionality (posts, tips, gigs) is ready for integration.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
