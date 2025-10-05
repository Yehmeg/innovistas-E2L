import React, { useState, useCallback, useMemo } from 'react';
import { useStudyChainAdvanced } from './hooks/useStudyChainAdvanced';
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


// --- EXISTING INTERFACES (keep your current ones) ---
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
  { id: 301, title: "Top-Rated Proofreader", date: "2025-07-15", link: "https://mock.etherscan.io/sbt/0xProofread" },
  { id: 302, title: "Advanced JS Contributor", date: "2025-05-20", link: "https://mock.etherscan.io/sbt/0xJSContribute" },
  { id: 303, title: "Community Mentor Q3 '25", date: "2025-09-01", link: "https://mock.etherscan.io/sbt/0xMentor" },
];

// --- YOUR EXISTING COMPONENTS (keep these exactly as they are) ---

// Wallet Status Component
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
            Connecting...
          </>
        ) : (
          <>
            <Wallet size={18} className="mr-2" />
            Connect Wallet
          </>
        )}
      </button>
    );
  }

  return (
    <div className="flex items-center space-x-3">
      <div className="text-right text-sm">
        <p className="font-semibold text-gray-800">{user.balance.toFixed(2)} E2L</p>
        <p className="text-gray-500">Rep: {user.reputation.toFixed(1)}/5.0</p>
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

// Tipping Modal Component (Enhanced for blockchain)
const TippingModal: React.FC<{ post: any; onClose: () => void; onSendTip: (postId: number, amount: number) => Promise<void> }> = ({ post, onClose, onSendTip }) => {
  const [tipAmount, setTipAmount] = useState<number>(0.001);
  const [isSending, setIsSending] = useState<boolean>(false);

  const handleSendTip = async () => {
    setIsSending(true);
    try {
      await onSendTip(post.id, tipAmount);
      onClose();
      alert(`Successfully sent ${tipAmount} ETH to the author!`);
    } catch (error: any) {
      alert('Tip failed: ' + (error.reason || error.message));
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-xl shadow-xl max-w-md w-full mx-4">
        <h3 className="text-xl font-bold text-indigo-700 mb-4">Send Real ETH Tip</h3>
        <p className="text-sm text-gray-600 mb-4">This will send real cryptocurrency from your wallet!</p>
        
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Tip Amount (ETH)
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
                Sending...
              </>
            ) : (
              <>
                <Send size={16} className="mr-2" />
                Send {tipAmount} ETH
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

// SBT Card Component (unchanged)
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
        View on Chain
      </a>
    </div>
  );
};

// Comment Section Component (unchanged)
const CommentSection: React.FC<{ postId: number, initialCount: number }> = ({ postId, initialCount }) => {
  const [comment, setComment] = useState('');
  const mockComments = useMemo(() => [
    { author: "Student X", text: "This is so helpful! Thanks!", isReply: false },
    { author: "Blockchain User", text: "Happy to share!", isReply: true },
  ], []);
  
  const handlePostComment = () => {
    if (comment.trim()) {
      console.log(`[Post ID ${postId}] New Comment: ${comment}`);
      setComment('');
      alert("Comment posted (blockchain integration coming soon)!");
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

// Enhanced Post Component with Blockchain Data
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
          <span className="flex items-center"><DollarSign size={12} className="mr-1 text-yellow-500" /> Real Tips</span>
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
          <p className="text-xs text-gray-500">Blockchain Address</p>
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
          <DollarSign size={16} className="mr-1" /> Real ETH Tip
        </button>
      </div>
      
      {isTipping && <TippingModal post={post} onClose={() => setIsTipping(false)} onSendTip={onSendTip} />}
    </div>
  );
};

// Enhanced Gig Card with Real Blockchain Integration
const GigCard: React.FC<{ gig: any; handleJobAcceptance: (gigId: number) => void; userId: string; isCondensed?: boolean }> = ({ gig, handleJobAcceptance, userId, isCondensed = false }) => {
  const [isTxPending, setIsTxPending] = useState<boolean>(false);
  const isAcceptable = gig.status === 'Open' && gig.client.toLowerCase() !== userId.toLowerCase();

  const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
    let classes = "px-2 py-0.5 text-xs rounded-full font-medium flex items-center";
    let icon = <CheckCircle size={14} className="mr-1" />;
    
    switch (status) {
      case 'Open':
        classes += " bg-green-100 text-green-600";
        break;
      case 'Assigned':
        classes += " bg-blue-100 text-indigo-700";
        icon = <ShieldCheck size={14} className="mr-1" />;
        break;
      case 'Completed':
        classes += " bg-purple-100 text-purple-700";
        icon = <CheckCircle size={14} className="mr-1" />;
        break;
      default:
        classes += " bg-gray-100 text-gray-700";
        icon = <Briefcase size={14} className="mr-1" />;
    }
    
    return <span className={classes}>{icon} {status}</span>;
  };

  const handleAccept = async () => {
    setIsTxPending(true);
    try {
      await handleJobAcceptance(gig.id);
      alert('Gig accepted successfully! Transaction confirmed on blockchain.');
    } catch (error: any) {
      alert('Failed to accept gig: ' + (error.reason || error.message));
    } finally {
      setIsTxPending(false);
    }
  };

  if (isCondensed) {
    return (
      <div className="bg-white p-4 rounded-xl shadow border border-gray-100">
        <h5 className="font-bold text-sm text-green-600 truncate">{gig.title}</h5>
        <div className="flex justify-between items-center text-xs mt-1">
          <p className="font-extrabold text-indigo-700 flex items-center">
            <DollarSign size={12} className="mr-1" />{gig.price.toFixed(3)} ETH
          </p>
          <StatusBadge status={gig.status} />
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white p-5 rounded-xl shadow-lg border border-gray-100">
      <h3 className="text-xl font-bold text-indigo-700 mb-2">{gig.title}</h3>
      <div className="flex justify-between items-center mb-4">
        <p className="text-2xl font-extrabold text-green-600 flex items-center">
          <DollarSign size={20} className="mr-1" />{gig.price.toFixed(3)} ETH
        </p>
        <StatusBadge status={gig.status} />
      </div>

      <p className="text-gray-700 mb-4">{gig.description}</p>

      <div className="text-sm text-gray-600 mb-4 space-y-1 border-t pt-3">
        <p>Client: <span className="font-mono text-xs font-semibold bg-gray-100 px-1 rounded">{gig.client.slice(0, 10)}...</span></p>
        <p>Deadline: <span className="font-semibold">{new Date(gig.deadline * 1000).toLocaleDateString()}</span></p>
        <p>Payment: <span className="font-semibold text-green-600">Escrowed on Blockchain</span></p>
      </div>
      
      {isAcceptable && (
        <button 
          onClick={handleAccept}
          disabled={isTxPending}
          className="w-full py-2 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 transition disabled:opacity-50 flex items-center justify-center"
        >
          {isTxPending ? (
            <>
              <Loader2 size={18} className="animate-spin mr-2" />
              Processing Transaction...
            </>
          ) : (
            'Accept Gig (Real Transaction)'
          )}
        </button>
      )}
    </div>
  );
};

// Group Card Component (unchanged - using mock data)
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

// --- MAIN APP COMPONENT WITH BLOCKCHAIN INTEGRATION ---
const App: React.FC = () => {
  // Use blockchain hook instead of mock data
  const {
    isConnected,
    isConnecting,
    account,
    user,
    profile,
    posts,
    gigs,
    loading,
    connectWallet,
    registerStudent,
    createPost,
    tipPost,
    createGig,
    acceptGig,
    CATEGORIES,
    CONTRACT_ADDRESS
  } = useStudyChainAdvanced();

  // UI State
  const [currentView, setCurrentView] = useState<string>('Feed');
  const [showRegisterForm, setShowRegisterForm] = useState(false);
  const [showPostForm, setShowPostForm] = useState(false);
  const [showGigForm, setShowGigForm] = useState(false);

  // Form states
  const [username, setUsername] = useState('');
  const [university, setUniversity] = useState('');
  const [skills, setSkills] = useState('');
  
  const [postTitle, setPostTitle] = useState('');
  const [postContent, setPostContent] = useState('');
  const [postCategory, setPostCategory] = useState(0);
  
  const [gigTitle, setGigTitle] = useState('');
  const [gigDescription, setGigDescription] = useState('');
  const [gigPayment, setGigPayment] = useState('');
  const [gigDeadline, setGigDeadline] = useState('');

  // Filter user's own content
  const userPosts = useMemo(() => {
    return posts.filter(p => p.author.toLowerCase() === account?.toLowerCase());
  }, [posts, account]);

  const userGigs = useMemo(() => {
    return gigs.filter(g => g.client.toLowerCase() === account?.toLowerCase());
  }, [gigs, account]);

  // Handle registration
  const handleRegister = async () => {
    if (!username || !university) return;
    
    try {
      const skillsArray = skills.split(',').map(s => s.trim()).filter(s => s.length > 0);
      await registerStudent(username, university, skillsArray);
      
      alert('Registration successful! Profile created on blockchain.');
      setShowRegisterForm(false);
      setUsername('');
      setUniversity('');
      setSkills('');
    } catch (error: any) {
      console.error('Registration failed:', error);
      alert('Registration failed: ' + (error.reason || error.message));
    }
  };

  // Handle post creation
  const handleCreatePost = async () => {
    if (!postTitle || !postContent) return;
    
    try {
      await createPost(postTitle, postContent, postCategory);
      
      alert('Post created successfully on blockchain!');
      setShowPostForm(false);
      setPostTitle('');
      setPostContent('');
      setPostCategory(0);
    } catch (error: any) {
      console.error('Post creation failed:', error);
      alert('Post creation failed: ' + (error.reason || error.message));
    }
  };

  // Handle gig creation
  const handleCreateGig = async () => {
    if (!gigTitle || !gigDescription || !gigPayment || !gigDeadline) return;
    
    try {
      const deadlineTimestamp = Math.floor(new Date(gigDeadline).getTime() / 1000);
      await createGig(gigTitle, gigDescription, deadlineTimestamp, gigPayment);
      
      alert('Gig created successfully! Payment escrowed on blockchain.');
      setShowGigForm(false);
      setGigTitle('');
      setGigDescription('');
      setGigPayment('');
      setGigDeadline('');
    } catch (error: any) {
      console.error('Gig creation failed:', error);
      alert('Gig creation failed: ' + (error.reason || error.message));
    }
  };

  // Handle like (placeholder - could be blockchain transaction)
  const handleLike = useCallback((postId: number) => {
    console.log(`Liked post ${postId} - blockchain integration coming soon`);
    // For now, just console log. In full implementation, this could be a micro-transaction
  }, []);

  // Not connected state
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
              Real Blockchain Integration
            </p>
            <p style={{ color: '#6b7280', marginBottom: '2rem' }}>
              Connect MetaMask to interact with deployed smart contract on Hardhat Local blockchain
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
                Connecting to Blockchain...
              </>
            ) : (
              <>
                <Wallet size={20} />
                Connect to Hardhat Local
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
            <strong>🔥 Real Blockchain Integration!</strong><br/>
            • Contract Address: {CONTRACT_ADDRESS.slice(0, 10)}...<br/>
            • Network: Hardhat Local (Chain ID: 1337)<br/>
            • Real MetaMask transactions required<br/>
            • Your posts & gigs stored on blockchain
          </div>
        </div>
      </div>
    );
  }

  // Registration required state  
  if (!profile?.isRegistered) {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: '#f9fafb', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
        <div style={{ maxWidth: '500px', width: '100%' }}>
          <div style={{ backgroundColor: 'white', borderRadius: '1rem', boxShadow: '0 10px 15px rgba(0, 0, 0, 0.1)', padding: '2rem' }}>
            <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
              <User size={48} style={{ color: '#4f46e5', margin: '0 auto 1rem' }} />
              <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#1f2937', marginBottom: '0.5rem' }}>Create Blockchain Profile</h2>
              <p style={{ color: '#6b7280' }}>Register your student profile on the blockchain</p>
              
              <div style={{ marginTop: '1rem', padding: '0.75rem', backgroundColor: '#dbeafe', borderRadius: '0.5rem', fontSize: '0.875rem', color: '#1d4ed8' }}>
                <strong>Connected Wallet:</strong><br/>
                {account?.slice(0, 10)}...{account?.slice(-8)}<br/>
                <strong>Contract:</strong> {CONTRACT_ADDRESS.slice(0, 10)}...
              </div>
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', color: '#374151', marginBottom: '0.5rem' }}>Username</label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '1px solid #d1d5db',
                    borderRadius: '0.5rem',
                    fontSize: '1rem',
                    outline: 'none'
                  }}
                  placeholder="Your username"
                />
              </div>
              
              <div>
                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', color: '#374151', marginBottom: '0.5rem' }}>University</label>
                <input
                  type="text"
                  value={university}
                  onChange={(e) => setUniversity(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '1px solid #d1d5db',
                    borderRadius: '0.5rem',
                    fontSize: '1rem',
                    outline: 'none'
                  }}
                  placeholder="Your university"
                />
              </div>
              
              <div>
                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', color: '#374151', marginBottom: '0.5rem' }}>Skills</label>
                <input
                  type="text"
                  value={skills}
                  onChange={(e) => setSkills(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '1px solid #d1d5db',
                    borderRadius: '0.5rem',
                    fontSize: '1rem',
                    outline: 'none'
                  }}
                  placeholder="JavaScript, Python, Mathematics (comma separated)"
                />
              </div>
              
              <button
                onClick={handleRegister}
                disabled={loading || !username || !university}
                style={{
                  width: '100%',
                  backgroundColor: loading ? '#9ca3af' : '#4f46e5',
                  color: 'white',
                  fontWeight: '600',
                  padding: '0.75rem',
                  borderRadius: '0.5rem',
                  border: 'none',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem'
                }}
              >
                {loading ? (
                  <>
                    <Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} />
                    Creating on Blockchain...
                  </>
                ) : (
                  'Create Profile (Real Transaction)'
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Main dashboard (using your existing layout)
  return (
    <div className="min-h-screen bg-gray-50 font-sans flex flex-col">
      {/* Header - Enhanced with blockchain info */}
      <header className="fixed top-0 left-0 right-0 bg-white shadow-lg z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <h1 className="text-2xl font-extrabold text-indigo-600 flex items-center">
            E2L DApp <Gem size={20} className="ml-1 text-yellow-500" />
            <span className="ml-2 px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
              🔗 Live Blockchain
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
      <center>
      <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-20 md:pb-4">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm p-6 mb-6 shadow-lg shadow-2xl">
              <h3 className="text-lg font-semibold mb-4 flex items-center shadow-lg ">
                Create Content
                <span className="ml-2 px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">Blockchain</span>
              </h3>
              
              <div className="space-y-3">
                <button
                  onClick={() => setShowPostForm(true)}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg flex items-center justify-center transition-colors"
                >
                  <Plus size={16} className="mr-2" />
                  Share Knowledge
                </button>
                
                <button
                  onClick={() => setShowGigForm(true)}
                  className="w-full bg-green-600 hover:bg-green-700 text-white font-medium py-2 px-4 rounded-lg flex items-center justify-center transition-colors"
                >
                  <Plus size={16} className="mr-2" />
                  Post Gig
                </button>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm shadow-2xl p-6">
              <h3 className="text-lg font-semibold mb-4">Blockchain Stats</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Posts</span>
                  <span className="font-medium">{posts.length} on-chain</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Gigs</span>
                  <span className="font-medium">{gigs.length} available</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Contract</span>
                  <span className="font-mono text-xs">{CONTRACT_ADDRESS.slice(0, 8)}...</span>
                </div>
              </div>
            </div>
          </div>

          {/* Main Content Area */}
          <div className="lg:col-span-3">
            {currentView === 'Feed' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h2 className="text-xl font-semibold">Blockchain Knowledge Feed</h2>
                  <span className="text-sm text-gray-500">{posts.length} posts from contract</span>
                </div>
                
                {posts.length === 0 ? (
                  <div className="text-center py-12">
                    <Rss size={48} className="mx-auto text-gray-400 mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No posts on blockchain yet</h3>
                    <p className="text-gray-500">Be the first to share educational content!</p>
                  </div>
                ) : (
                  posts.map((post) => (
                    <Post 
                      key={post.id} 
                      post={post} 
                      onSendTip={tipPost}
                      onLike={handleLike}
                    />
                  ))
                )}
              </div>
            )}

            {currentView === 'Marketplace' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h2 className="text-xl font-semibold">Blockchain Gig Marketplace</h2>
                  <span className="text-sm text-gray-500">{gigs.length} gigs on-chain</span>
                </div>
                
                {gigs.length === 0 ? (
                  <div className="text-center py-12">
                    <Briefcase size={48} className="mx-auto text-gray-400 mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No gigs on blockchain yet</h3>
                    <p className="text-gray-500">Create the first freelance opportunity!</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {gigs.map((gig) => (
                      <GigCard 
                        key={gig.id} 
                        gig={gig} 
                        handleJobAcceptance={acceptGig}
                        userId={account || ''}
                      />
                    ))}
                  </div>
                )}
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
                <h2 className="text-xl font-semibold">Blockchain Profile & Credentials</h2>
                
                <div className="bg-white p-6 rounded-xl shadow-lg border border-indigo-200">
                  <h3 className="text-2xl font-bold text-indigo-700 mb-3">
                    {profile?.username || 'Anonymous User'}
                  </h3>
                  <p className="text-gray-700 mb-4 italic">{profile?.university}</p>
                  
                  <div className="grid grid-cols-2 gap-4 text-sm font-medium">
                    <div className="flex items-center text-gray-800">
                      <Wallet size={16} className="text-green-500 mr-2" />
                      Balance: <span className="ml-1 font-bold">{user.balance.toFixed(3)} ETH</span>
                    </div>
                    <div className="flex items-center text-gray-800">
                      <Award size={16} className="text-yellow-500 mr-2" />
                      Reputation: <span className="ml-1 font-bold">{user.reputation.toFixed(1)}/5.0</span>
                    </div>
                    <div className="flex items-center text-gray-800 col-span-2">
                      <Code size={16} className="text-purple-600 mr-2" />
                      Wallet: <span className="ml-1 font-mono text-xs bg-gray-100 px-2 py-1 rounded">{account}</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="text-2xl font-bold text-indigo-700 flex items-center">
                    <ShieldCheck size={24} className="mr-2 text-green-500" /> Soulbound Tokens (Mock)
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {MOCK_SBTS.map(sbt => (
                      <SBTCard key={sbt.id} sbt={sbt} />
                    ))}
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="text-2xl font-bold text-indigo-700">Your Blockchain Contributions</h3>
                  
                  <h4 className="font-semibold text-lg text-indigo-600">Your Posts ({userPosts.length})</h4>
                  <div className="space-y-3">
                    {userPosts.length > 0 ? (
                      userPosts.map(post => <Post key={post.id} post={post} onSendTip={tipPost} onLike={handleLike} isCondensed={true} />)
                    ) : (
                      <p className="text-gray-500 text-sm italic">No posts from your wallet address yet.</p>
                    )}
                  </div>
                  
                  <h4 className="font-semibold text-lg text-indigo-600">Your Gigs ({userGigs.length})</h4>
                  <div className="space-y-3">
                    {userGigs.length > 0 ? (
                      userGigs.map(gig => <GigCard key={gig.id} gig={gig} handleJobAcceptance={acceptGig} userId={account || ''} isCondensed={true} />)
                    ) : (
                      <p className="text-gray-500 text-sm italic">No gigs created by your wallet address yet.</p>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
      </center>

      {/* Modal Forms */}
      {showPostForm && (
        <center>
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white p-6 rounded-xl shadow-2xl w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Share Knowledge on Blockchain</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Title</label>
                <input
                  type="text"
                  value={postTitle}
                  onChange={(e) => setPostTitle(e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="Post title"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                <select
                  value={postCategory}
                  onChange={(e) => setPostCategory(Number(e.target.value))}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  {CATEGORIES.map((category, index) => (
                    <option key={index} value={index}>{category}</option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Content</label>
                <textarea
                  value={postContent}
                  onChange={(e) => setPostContent(e.target.value)}
                  rows={4}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="Share your knowledge..."
                />
              </div>
              
              <div className="flex space-x-3">
                <button
                  onClick={handleCreatePost}
                  disabled={loading || !postTitle || !postContent}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-medium py-2 px-4 rounded-lg"
                >
                  {loading ? 'Creating on Chain...' : 'Create Post'}
                </button>
                
                <button
                  onClick={() => setShowPostForm(false)}
                  className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-700 font-medium py-2 px-4 rounded-lg"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
        </center>
      )}

      {showGigForm && (
        <center>
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white p-6 rounded-xl shadow-2xl w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Post Gig on Blockchain</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Title</label>
                <input
                  type="text"
                  value={gigTitle}
                  onChange={(e) => setGigTitle(e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="Gig title"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                <textarea
                  value={gigDescription}
                  onChange={(e) => setGigDescription(e.target.value)}
                  rows={3}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="Describe what you need..."
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Payment (ETH)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={gigPayment}
                  onChange={(e) => setGigPayment(e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="0.01"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Deadline</label>
                <input
                  type="date"
                  value={gigDeadline}
                  onChange={(e) => setGigDeadline(e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
              
              <div className="flex space-x-3">
                <button
                  onClick={handleCreateGig}
                  disabled={loading || !gigTitle || !gigDescription || !gigPayment || !gigDeadline}
                  className="flex-1 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white font-medium py-2 px-4 rounded-lg"
                >
                  {loading ? 'Creating on Chain...' : 'Post Gig'}
                </button>
                
                <button
                  onClick={() => setShowGigForm(false)}
                  className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-700 font-medium py-2 px-4 rounded-lg"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
        </center>
      )}
    </div>
  );
};

export default App;
