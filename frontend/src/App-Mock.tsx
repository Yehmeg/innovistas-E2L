import React, { useState, useCallback, useMemo, useEffect } from 'react';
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
  ExternalLink
} from 'lucide-react';

// --- TYPE DEFINITIONS ---
interface MockUser {
  address: string;
  balance: number;
  reputation: number;
  name: string;
  bio: string;
}

interface Post {
  id: number;
  author: string;
  content: string;
  likes: number;
  tips: number;
  reputation: number;
  comments: number;
  attachmentURL?: string;
}

interface Gig {
  id: number;
  title: string;
  price: number;
  client: string;
  status: string;
}

interface Group {
  id: number;
  title: string;
  requirement: string;
  userHasAccess: boolean;
}

interface SBT {
  id: number;
  title: string;
  date: string;
  link: string;
}

interface WalletStatusProps {
  isConnected: boolean;
  isConnecting: boolean;
  user: MockUser;
  handleConnectWallet: (connect: boolean) => void;
}

interface TippingModalProps {
  post: Post;
  onClose: () => void;
  onSendTip: (author: string, amount: number) => Promise<void>;
}

interface PostProps {
  post: Post;
  onSendTip: (author: string, amount: number) => Promise<void>;
  onLike: (postId: number) => void;
  isCondensed?: boolean;
}

interface GigCardProps {
  gig: Gig;
  handleJobAcceptance: (gigId: number, action: string, setTxPending: (pending: boolean) => void) => void;
  userId: string;
  isCondensed?: boolean;
}

interface GroupCardProps {
  group: Group;
}

interface SBTCardProps {
  sbt: SBT;
}

interface NavItem {
  name: string;
  icon: React.ComponentType<{ size: number; className?: string }>;
  view: string;
}

interface NavButtonProps {
  item: NavItem;
}

// --- MOCK DATA ---
const INITIAL_MOCK_USER: MockUser = {
  address: "0xAbCd...1234",
  balance: 0,
  reputation: 0,
  name: "Alex J. Student",
  bio: "Expert in Organic Chemistry and Python. Dedicated to shared learning and high-quality gig work."
};

const MOCK_API_DATA = {
    userBalance: 1250.75,
    userReputation: 4.7,
    posts: [
      { 
        id: 1, 
        author: "Jane D. Smith", 
        content: "My simplified notes on the French Revolution (1789-1799) are now live! Check the attached PDF for a 5-star summary. #History #StudyTips", 
        likes: 45, 
        tips: 12, 
        reputation: 4.9, 
        comments: 7,
        attachmentURL: "https://via.placeholder.com/600x400?text=French+Revolution+Notes"
      },
      { 
        id: 2, 
        author: INITIAL_MOCK_USER.name,
        content: "Need help optimizing your React hooks? I put together a quick guide on useCallback and useMemo. Let me know if it helps!", 
        likes: 120, 
        tips: 35, 
        reputation: 4.5, 
        comments: 15,
        attachmentURL: "https://via.placeholder.com/600x300?text=React+Hooks+Cheatsheet"
      },
      {
        id: 3, 
        author: "Prof. E. Chen", 
        content: "Final thoughts on the latest Organic Chemistry synthesis challenges. The solution is simpler than you think: use a phase transfer catalyst. #Chemistry", 
        likes: 88, 
        tips: 18, 
        reputation: 5.0, 
        comments: 22,
      }
    ] as Post[],
    gigs: [
      { id: 101, title: "Proofread 10-page Research Paper (APA)", price: 50, client: "0xClientA...5678", status: 'Open' },
      { id: 102, title: "Fix React Component Bug (Conditional Rendering)", price: 75, client: INITIAL_MOCK_USER.address, status: 'Escrow Locked' },
      { id: 103, title: "Design 3 Logos for Student Startup", price: 120, client: "0xClientC...9012", status: 'Verification Pending' },
      { id: 104, title: "Advanced Linear Algebra Homework Help", price: 30, client: "0xClientD...3456", status: 'Open' },
    ] as Gig[],
    groups: [
      { id: 201, title: "Advanced Organic Chemistry Tutoring", requirement: "ChemExpert NFT", userHasAccess: false },
      { id: 202, title: "Backend Development with Node.js/Web3", requirement: "DevToken x 100", userHasAccess: true },
      { id: 203, title: "Econometrics Research Group (PhD Level)", requirement: "5.0 Reputation", userHasAccess: false },
    ] as Group[],
    sbts: [
      { id: 301, title: "Top-Rated Proofreader", date: "2025-07-15", link: "https://mock.etherscan.io/sbt/0xProofread" },
      { id: 302, title: "Advanced JS Contributor", date: "2025-05-20", link: "https://mock.etherscan.io/sbt/0xJSContribute" },
      { id: 303, title: "Community Mentor Q3 '25", date: "2025-09-01", link: "https://mock.etherscan.io/sbt/0xMentor" },
    ] as SBT[]
};

// --- MISSING COMPONENTS ---

// Wallet Status Component
const WalletStatus: React.FC<WalletStatusProps> = ({ isConnected, isConnecting, user, handleConnectWallet }) => {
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

// Tipping Modal Component
const TippingModal: React.FC<TippingModalProps> = ({ post, onClose, onSendTip }) => {
  const [tipAmount, setTipAmount] = useState<number>(5);
  const [isSending, setIsSending] = useState<boolean>(false);

  const handleSendTip = async () => {
    setIsSending(true);
    try {
      await onSendTip(post.author, tipAmount);
      onClose();
      alert(`Successfully sent ${tipAmount} E2L to ${post.author}!`);
    } catch (error) {
      alert('Tip failed. Please try again.');
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-xl shadow-xl max-w-md w-full mx-4">
        <h3 className="text-xl font-bold text-indigo-700 mb-4">Send Tip to {post.author}</h3>
        
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Tip Amount (E2L)
          </label>
          <input
            type="number"
            value={tipAmount}
            onChange={(e) => setTipAmount(Number(e.target.value))}
            min="1"
            max="100"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div className="flex space-x-3">
          <button
            onClick={onClose}
            className="flex-1 py-2 px-4 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition"
          >
            Cancel
          </button>
          <button
            onClick={handleSendTip}
            disabled={isSending}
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
                Send Tip
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

// SBT Card Component
const SBTCard: React.FC<SBTCardProps> = ({ sbt }) => {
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

// Comment Section Component
const CommentSection: React.FC<{ postId: number, initialCount: number }> = ({ postId, initialCount }) => {
  const [comment, setComment] = useState('');
  const mockComments = useMemo(() => [
    { author: "Student X", text: "This is so helpful! Thanks!", isReply: false },
    { author: "Alex J. Student", text: "Happy to share!", isReply: true },
  ], []);
  
  const handlePostComment = () => {
    if (comment.trim()) {
      console.log(`[Post ID ${postId}] New Comment: ${comment}`);
      setComment('');
      alert("Comment posted (simulated on-chain storage)!");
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
          placeholder="Add an on-chain comment..."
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

// Post Component
const Post: React.FC<PostProps> = ({ post, onSendTip, onLike, isCondensed = false }) => {
  const [isTipping, setIsTipping] = useState<boolean>(false);
  const [showComments, setShowComments] = useState<boolean>(false);
  
  const postClasses = isCondensed ? "bg-white p-4 rounded-xl shadow border border-gray-100" : "bg-white p-5 rounded-xl shadow-lg border border-gray-100 transition hover:shadow-xl";
  
  if (isCondensed) {
    return (
      <div className={postClasses}>
        <h5 className="font-bold text-sm text-indigo-600 truncate">{post.content.slice(0, 50)}...</h5>
        <div className="flex items-center text-xs text-gray-500 mt-1 space-x-3">
          <span className="flex items-center"><Heart size={12} className="mr-1 text-red-400" /> {post.likes}</span>
          <span className="flex items-center"><DollarSign size={12} className="mr-1 text-yellow-500" /> {post.tips}</span>
        </div>
      </div>
    );
  }
  
  return (
    <div className={postClasses}>
      <div className="flex items-center mb-3">
        <User size={20} className="text-indigo-500 mr-2" />
        <h4 className="font-bold text-lg text-indigo-700">{post.author}</h4>
        <div className="ml-auto flex items-center text-sm text-yellow-600 font-semibold">
          <Award size={16} className="mr-1" /> {post.reputation.toFixed(1)}/5.0
        </div>
      </div>
      
      <p className="text-gray-800 mb-4 leading-relaxed">{post.content}</p>

      {post.attachmentURL && (
        <div className="border border-indigo-200 bg-indigo-50 rounded-lg p-3 mb-4">
          <h5 className="font-semibold text-indigo-700 flex items-center mb-2">
            <FileText size={18} className="mr-2" /> Attached Study Notes
          </h5>
          <img src={post.attachmentURL} alt="Attached Study Notes" className="w-full h-auto rounded-md object-cover" />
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
          <DollarSign size={16} className="mr-1" /> Tip Creator
        </button>
      </div>
      
      {isTipping && <TippingModal post={post} onClose={() => setIsTipping(false)} onSendTip={onSendTip} />}
    </div>
  );
};

// Gig Card Component
const GigCard: React.FC<GigCardProps> = ({ gig, handleJobAcceptance, userId, isCondensed = false }) => {
  const [isTxPending, setIsTxPending] = useState<boolean>(false);
  const isAcceptable = gig.status === 'Open';
  const isClient = gig.client === userId; 
  const isFreelancerWorking = gig.status === 'Escrow Locked' && gig.client !== userId;
  const isReadyForVerification = gig.status === 'Verification Pending' && isClient;

  const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
    let classes = "px-2 py-0.5 text-xs rounded-full font-medium flex items-center";
    let icon = <Loader2 size={14} className="mr-1 animate-spin" />;
    
    switch (status) {
      case 'Open':
        classes += " bg-green-100 text-green-600";
        icon = <CheckCircle size={14} className="mr-1" />;
        break;
      case 'Escrow Locked':
        classes += " bg-blue-100 text-indigo-700";
        icon = <ShieldCheck size={14} className="mr-1" />;
        break;
      case 'Verification Pending':
        classes += " bg-yellow-100 text-yellow-700";
        icon = <Loader2 size={14} className="mr-1 animate-spin" />;
        break;
      default:
        classes += " bg-gray-100 text-gray-700";
        icon = <Briefcase size={14} className="mr-1" />;
    }
    
    return <span className={classes}>{icon} {status}</span>;
  };

  const actionButton = useMemo(() => {
    if (isTxPending) {
        return (
            <button className="w-full py-2 bg-yellow-500 text-white rounded-lg font-semibold flex items-center justify-center cursor-not-allowed">
                <Loader2 size={18} className="animate-spin mr-2" />
                Processing Transaction...
            </button>
        );
    }

    if (isFreelancerWorking) {
      return (
        <button 
          className="w-full py-2 bg-orange-500 text-white rounded-lg font-semibold hover:bg-orange-600 transition"
          onClick={() => handleJobAcceptance(gig.id, 'submit', setIsTxPending)}
        >
          Submit Work (Simulates calling Escrow.submitProof)
        </button>
      );
    }
    
    if (isReadyForVerification) {
        return (
          <button 
            className="w-full py-2 bg-indigo-500 text-white rounded-lg font-semibold hover:bg-indigo-600 transition"
            onClick={() => handleJobAcceptance(gig.id, 'release', setIsTxPending)}
          >
            Verify & Release Funds (Simulates Escrow.release)
          </button>
        );
    }
    
    if (isAcceptable) {
      return (
        <button 
          onClick={() => handleJobAcceptance(gig.id, 'accept', setIsTxPending)}
          className="w-full py-2 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 transition"
        >
          Accept Gig (Simulates Escrow.lockFunds)
        </button>
      );
    }

    return null;
  }, [gig.status, isAcceptable, isClient, isFreelancerWorking, isReadyForVerification, isTxPending, handleJobAcceptance, gig.id]);

  if (isCondensed) {
    return (
      <div className="bg-white p-4 rounded-xl shadow border border-gray-100">
        <h5 className="font-bold text-sm text-green-600 truncate">{gig.title.slice(0, 50)}...</h5>
        <div className="flex justify-between items-center text-xs mt-1">
          <p className="font-extrabold text-indigo-700 flex items-center">
            <DollarSign size={12} className="mr-1" />{gig.price} E2L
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
          <DollarSign size={20} className="mr-1" />{gig.price} E2L
        </p>
        <StatusBadge status={gig.status} />
      </div>

      <div className="text-sm text-gray-600 mb-4 space-y-1 border-t pt-3">
        <p>Client Address: <span className="font-mono text-xs font-semibold bg-gray-100 px-1 rounded">{gig.client.slice(0, 10)}...</span></p>
        <p>Mechanism: <span className="font-semibold">Smart Contract Escrow</span></p>
      </div>
      
      {actionButton}
    </div>
  );
};

// Group Card Component
const GroupCard: React.FC<GroupCardProps> = ({ group }) => {
  const [isChecking, setIsChecking] = useState<boolean>(false);
  
  const handleAccessCheck = async () => {
    setIsChecking(true);
    console.log(`[Chain Query] Simulating NFT balance check for group: ${group.title}`);
    await new Promise<void>(resolve => setTimeout(resolve, 1500));
    setIsChecking(false);
    
    if (!group.userHasAccess) {
        alert(`Access Denied. You need the ${group.requirement} to join this premium group.`);
    }
  };

  const getGroupTheme = (requirement: string) => {
    if (requirement.includes('NFT')) {
      return { classes: 'bg-yellow-50/50 border-yellow-300 text-yellow-800', iconColor: 'text-yellow-500' };
    }
    if (requirement.includes('Token')) {
      return { classes: 'bg-blue-50/50 border-blue-300 text-blue-800', iconColor: 'text-blue-500' };
    }
    return { classes: 'bg-gray-50/50 border-gray-300 text-gray-800', iconColor: 'text-gray-500' };
  };

  const theme = getGroupTheme(group.requirement);
  
  return (
    <div className={`p-5 rounded-xl shadow-lg border ${theme.classes} transition hover:shadow-xl`}>
      <h3 className="text-xl font-bold mb-2 flex items-center">
        <Users size={20} className={`mr-2 ${theme.iconColor}`} /> {group.title}
      </h3>
      
      <p className="text-sm mb-4">
        Access Requirement: <span className="font-extrabold">{group.requirement}</span>
      </p>

      {group.userHasAccess ? (
        <button className="w-full py-2 bg-green-500 text-white rounded-lg font-semibold disabled:opacity-80 transition cursor-default">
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

// --- MAIN APP COMPONENT ---
const App: React.FC = () => {
  const [isConnecting, setIsConnecting] = useState<boolean>(false);
  const [isConnected, setIsConnected] = useState<boolean>(false);
  const [isLoadingData, setIsLoadingData] = useState<boolean>(true);
  const [user, setUser] = useState<MockUser>(INITIAL_MOCK_USER);
  const [currentView, setCurrentView] = useState<string>('Feed');
  const [posts, setPosts] = useState<Post[]>([]);
  const [gigs, setGigs] = useState<Gig[]>([]);
  const [groups] = useState<Group[]>(MOCK_API_DATA.groups); 
  const [sbts] = useState<SBT[]>(MOCK_API_DATA.sbts);

  const userPosts = useMemo(() => {
    return posts.filter(p => p.author === user.name);
  }, [posts, user.name]);

  const userGigs = useMemo(() => {
    return gigs.filter(g => g.client === user.address);
  }, [gigs, user.address]);

  useEffect(() => {
    const loadData = async () => {
        await new Promise<void>(resolve => setTimeout(resolve, 500)); 
        setPosts(MOCK_API_DATA.posts);
        setGigs(MOCK_API_DATA.gigs);
        setIsLoadingData(false);
    };
    loadData();
  }, []);

  const handleConnectWallet = useCallback(async (connect: boolean) => {
    if (connect) {
      setIsConnecting(true);
      await new Promise<void>(resolve => setTimeout(resolve, 1500)); 
      setIsConnected(true);
      setUser(prev => ({ 
        ...prev, 
        balance: MOCK_API_DATA.userBalance, 
        reputation: MOCK_API_DATA.userReputation 
      }));
      setIsConnecting(false);
      console.log("[WAGMI] Wallet connected successfully.");
    } else {
      setIsConnected(false);
      setUser(INITIAL_MOCK_USER);
      console.log("[WAGMI] Wallet disconnected.");
    }
  }, []);

  const handleSendTip = useCallback(async (author: string, amount: number): Promise<void> => {
    console.log(`[Ethers.js] Preparing to send ${amount} E2L to ${author}...`);
    await new Promise<void>(resolve => setTimeout(resolve, 1500)); 
    
    setPosts(prev => prev.map(p => 
      p.author === author ? { ...p, tips: p.tips + 1, reputation: p.reputation + 0.05 } : p
    ));
    setUser(prev => ({ ...prev, balance: prev.balance - amount }));
  }, []);
  
  const handleJobAcceptance = useCallback(async (gigId: number, action: string, setTxPending: (pending: boolean) => void) => {
    setTxPending(true);
    
    let logMessage = '';
    let statusUpdate = '';
    let delay = 3000;
    
    switch (action) {
      case 'accept':
        logMessage = `[Escrow SC] Simulating locking funds for Gig ID: ${gigId}. (lockFunds()...)`;
        statusUpdate = 'Escrow Locked';
        break;
      case 'submit':
        logMessage = `[Escrow SC] Simulating freelancer submission for Gig ID: ${gigId}. (submitProof().. - Updated status is 'Verification Pending')`;
        statusUpdate = 'Verification Pending';
        break;
      case 'release':
        logMessage = `[Escrow SC] Simulating client releasing funds for Gig ID: ${gigId}. (releaseFunds()...)`;
        statusUpdate = 'Completed';
        delay = 4000;
        break;
      default:
        setTxPending(false);
        return;
    }

    console.log(logMessage);
    await new Promise<void>(resolve => setTimeout(resolve, delay)); 
    
    setGigs(prev => prev.map(g => 
      g.id === gigId ? { ...g, status: statusUpdate } : g
    ));

    setTxPending(false);
    alert(`Gig ID ${gigId} action (${action}) confirmed on chain!`);
  }, []);

  const handleLike = useCallback((postId: number) => {
    console.log(`[Tx] Simulating micro-transaction/reputation boost for Post ID: ${postId}`);
    setPosts(prev => prev.map(p => 
      p.id === postId ? { ...p, likes: p.likes + 1 } : p
    ));
    setUser(prev => ({ ...prev, reputation: Math.min(5.0, prev.reputation + 0.01) }));
  }, []);
  
  const renderView = () => {
    if (isLoadingData) {
        return (
            <div className="flex justify-center items-center h-96">
                <Loader2 size={48} className="animate-spin text-indigo-500" />
                <p className="ml-4 text-xl text-indigo-500">Loading DApp data...</p>
            </div>
        );
    }

    switch (currentView) {
      case 'Feed':
        return (
          <div className="space-y-6">
            <h2 className="text-3xl font-extrabold text-indigo-800">Knowledge Feed</h2>
            {posts.map(post => (
              <Post 
                key={post.id} 
                post={post} 
                onSendTip={handleSendTip}
                onLike={handleLike}
              />
            ))}
          </div>
        );

      case 'Marketplace':
        return (
          <div className="space-y-6">
            <h2 className="text-3xl font-extrabold text-indigo-800">Skill-Based Gig Marketplace</h2>
            <p className="text-gray-600 mb-4">Secure escrow and verifiable credentials (SBTs) for every project.</p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {gigs.map(gig => (
                <GigCard 
                  key={gig.id} 
                  gig={gig} 
                  handleJobAcceptance={handleJobAcceptance} 
                  userId={user.address}
                />
              ))}
            </div>
          </div>
        );

      case 'Groups':
        return (
          <div className="space-y-6">
            <h2 className="text-3xl font-extrabold text-indigo-800">NFT-Gated Expert Groups</h2>
            <p className="text-gray-600 mb-4">Premium subject-specific tutoring and study groups, access controlled by token ownership.</p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {groups.map(group => (
                <GroupCard key={group.id} group={group} />
              ))}
            </div>
          </div>
        );

      case 'Profile':
        return (
          <div className="space-y-8">
            <h2 className="text-3xl font-extrabold text-indigo-800">Student Profile & Credentials</h2>
            
            <div className="bg-white p-6 rounded-xl shadow-lg border border-indigo-200">
              <h3 className="text-2xl font-bold text-indigo-700 mb-3">
                {user.name}
              </h3>
              <p className="text-gray-700 mb-4 italic">{user.bio}</p>
              
              <div className="grid grid-cols-2 gap-4 text-sm font-medium">
                <div className="flex items-center text-gray-800">
                  <Wallet size={16} className="text-green-500 mr-2" />
                  Token Balance: <span className="ml-1 font-bold">{user.balance.toFixed(2)} E2L</span>
                </div>
                <div className="flex items-center text-gray-800">
                  <Award size={16} className="text-yellow-500 mr-2" />
                  Reputation Score: <span className="ml-1 font-bold">{user.reputation.toFixed(1)}/5.0</span>
                </div>
                <div className="flex items-center text-gray-800 col-span-2">
                  <Code size={16} className="text-purple-600 mr-2" />
                  Wallet Address: <span className="ml-1 font-mono text-xs bg-gray-100 px-2 py-1 rounded">{user.address}</span>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-2xl font-bold text-indigo-700 flex items-center">
                <ShieldCheck size={24} className="mr-2 text-green-500" /> Verifiable Credentials (SBTs)
              </h3>
              <p className="text-gray-600">Non-transferable Soulbound Tokens serve as transparent, tamper-proof skill proof.</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {sbts.map(sbt => (
                  <SBTCard key={sbt.id} sbt={sbt} />
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-2xl font-bold text-indigo-700 flex items-center">
                <Code size={24} className="mr-2 text-indigo-500" /> Your Contributions
              </h3>
              <p className="text-gray-600">Content and gigs associated with your wallet ID ({user.address.slice(0, 6)}...).</p>
              
              <h4 className="font-semibold text-lg text-indigo-600 mt-6">Uploaded Notes/Posts ({userPosts.length})</h4>
              <div className="space-y-3">
                {userPosts.length > 0 ? (
                  userPosts.map(post => <Post key={post.id} post={post} onSendTip={handleSendTip} onLike={handleLike} isCondensed={true} />)
                ) : (
                  <p className="text-gray-500 text-sm italic">No posts found by your account name.</p>
                )}
              </div>
              
              <h4 className="font-semibold text-lg text-indigo-600 mt-6">Gigs Created/Client Work ({userGigs.length})</h4>
              <div className="space-y-3">
                {userGigs.length > 0 ? (
                  userGigs.map(gig => <GigCard key={gig.id} gig={gig} handleJobAcceptance={handleJobAcceptance} userId={user.address} isCondensed={true} />)
                ) : (
                  <p className="text-gray-500 text-sm italic">No gigs found where you are the client.</p>
                )}
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };
  
  const navItems: NavItem[] = [
    { name: 'Feed', icon: Rss, view: 'Feed' },
    { name: 'Marketplace', icon: Briefcase, view: 'Marketplace' },
    { name: 'Groups', icon: Users, view: 'Groups' },
    { name: 'Profile', icon: User, view: 'Profile' },
  ];

  const NavButton: React.FC<NavButtonProps> = ({ item }) => {
    const isActive = currentView === item.view;
    const activeClasses = isActive ? "bg-indigo-600 text-white shadow-md" : "text-indigo-500 hover:bg-gray-100 hover:text-indigo-700";
    
    return (
      <button 
        onClick={() => setCurrentView(item.view)}
        className={`flex items-center justify-center p-2 rounded-xl transition ${activeClasses} focus:outline-none disabled:opacity-50`}
        disabled={isLoadingData}
      >
        <item.icon size={20} className="md:mr-2" />
        <span className="hidden md:inline font-semibold">{item.name}</span>
      </button>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 font-sans flex flex-col">
      <header className="fixed top-0 left-0 right-0 bg-white shadow-lg z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <h1 className="text-2xl font-extrabold text-indigo-600 flex items-center">
            E2L DApp <Gem size={20} className="ml-1 text-yellow-500" />
          </h1>
          
          <nav className="hidden md:flex space-x-2">
            {navItems.map(item => <NavButton key={item.name} item={item} />)}
          </nav>
          
          <WalletStatus 
            isConnected={isConnected} 
            isConnecting={isConnecting}
            user={user} 
            handleConnectWallet={handleConnectWallet}
          />
        </div>
      </header>

      <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-20 md:pb-4">
        {renderView()}
      </main>
      
      <footer className="fixed bottom-0 left-0 right-0 bg-white shadow-2xl border-t border-gray-100 z-40 md:hidden">
        <nav className="flex justify-around items-center h-16 w-full max-w-md mx-auto">
          {navItems.map(item => {
            const isActive = currentView === item.view;
            const classes = isActive ? "text-indigo-600" : "text-gray-500 hover:text-indigo-700";
            return (
              <button 
                key={item.name}
                onClick={() => setCurrentView(item.view)}
                className={`flex flex-col items-center text-xs transition ${classes} disabled:opacity-50`}
                disabled={isLoadingData}
              >
                <item.icon size={22} />
                <span className="mt-1">{item.name}</span>
              </button>
            );
          })}
        </nav>
      </footer>
    </div>
  );
};

export default App;
