// contracts/StudyChainE2L.sol
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.27;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title StudyChain E2L - Team Innovistas
 * @dev WORKING VERSION - Proper SBT implementation for OpenZeppelin v5
 * @notice Platform where students earn HLUSD by sharing knowledge
 */
contract StudyChainE2L is ERC721, ERC721URIStorage, ReentrancyGuard, Ownable {
    
    // ============ CUSTOM ERRORS (Gas Efficient) ============
    error AlreadyRegistered();
    error NotRegistered();
    error InvalidInput();
    error InsufficientPayment();
    error SelfInteractionNotAllowed();
    error PostNotFound();
    error AlreadyLiked();
    error NonTransferable();
    
    // ============ STRUCTS ============
    
    struct StudentProfile {
        uint128 profileId;
        uint128 reputationScore;
        uint64 totalEarnings;
        uint32 completedGigs;
        uint32 totalPosts;
        uint32 lastActivityTime;
        bool isVerified;
        string username;
        string university;
        string[] skills;
    }
    
    struct StudyPost {
        uint128 id;
        uint64 tipAmount;
        uint32 likeCount;
        uint32 timestamp;
        address author;
        string title;
        string content;
        string ipfsHash;
        StudyCategory category;
        bool isActive;
    }
    
    struct StudyGig {
        uint128 gigId;
        uint64 payment;
        uint32 deadline;
        uint32 createdAt;
        address client;
        address freelancer;
        string title;
        string description;
        string deliverableHash;
        GigStatus status;
        bool isDisputed;
    }
    
    // ============ ENUMS ============
    
    enum StudyCategory { 
        NOTES, 
        TUTORIAL, 
        PROJECT, 
        RESEARCH, 
        PROGRAMMING,
        MATHEMATICS,
        SCIENCE,
        LANGUAGE
    }
    
    enum GigStatus { 
        OPEN, 
        ASSIGNED, 
        SUBMITTED, 
        COMPLETED, 
        DISPUTED, 
        CANCELLED 
    }
    
    // ============ STATE VARIABLES ============
    
    uint128 private _nextProfileId = 1;
    uint128 private _nextPostId = 1;
    uint128 private _nextGigId = 1;
    
    // Platform constants
    uint256 public constant MIN_TIP = 0.001 ether; // 0.001 HLUSD
    uint256 public constant MIN_GIG_PAYMENT = 0.01 ether; // 0.01 HLUSD
    uint256 public constant PLATFORM_FEE_RATE = 250; // 2.5%
    
    address public treasuryWallet;
    
    // ============ MAPPINGS ============
    
    mapping(address => StudentProfile) public profiles;
    mapping(uint128 => StudyPost) public posts;
    mapping(uint128 => StudyGig) public gigs;
    mapping(address => mapping(uint128 => bool)) public hasLiked;
    mapping(address => uint128[]) public userPosts;
    mapping(address => uint128[]) public userGigs;
    
    // ============ EVENTS ============
    
    event ProfileCreated(
        address indexed user, 
        uint128 indexed profileId, 
        string username,
        string university
    );
    
    event ContentShared(
        uint128 indexed postId, 
        address indexed author, 
        StudyCategory category,
        string title
    );
    
    event ContentAppreciated(
        address indexed from, 
        address indexed to, 
        uint128 indexed postId, 
        uint256 amount
    );
    
    event GigPosted(
        uint128 indexed gigId,
        address indexed client,
        string title,
        uint256 payment
    );
    
    event GigAssigned(
        uint128 indexed gigId,
        address indexed freelancer
    );
    
    event GigCompleted(
        uint128 indexed gigId,
        address indexed freelancer,
        uint256 payment
    );
    
    event ReputationUpdated(
        address indexed user,
        uint256 newScore,
        string reason
    );
    
    // ============ CONSTRUCTOR ============
    
    constructor() ERC721("StudyChain Profile", "SCP") Ownable(msg.sender) {
        treasuryWallet = msg.sender;
    }
    
    // ============ MODIFIERS ============
    
    modifier onlyRegistered() {
        if (profiles[msg.sender].profileId == 0) revert NotRegistered();
        _;
    }
    
    modifier validPost(uint128 _postId) {
        if (posts[_postId].author == address(0)) revert PostNotFound();
        _;
    }
    
    // ============ MAIN FUNCTIONS ============
    
    /**
     * @dev Register new student profile
     */
    function registerStudent(
        string calldata _username,
        string calldata _university,
        string[] calldata _skills
    ) external {
        if (profiles[msg.sender].profileId != 0) revert AlreadyRegistered();
        if (bytes(_username).length == 0) revert InvalidInput();
        if (_skills.length > 10) revert InvalidInput(); // Max 10 skills
        
        uint128 profileId = _nextProfileId++;
        
        profiles[msg.sender] = StudentProfile({
            profileId: profileId,
            reputationScore: 100, // Starting reputation
            totalEarnings: 0,
            completedGigs: 0,
            totalPosts: 0,
            lastActivityTime: uint32(block.timestamp),
            isVerified: false,
            username: _username,
            university: _university,
            skills: _skills
        });
        
        // Mint Soul Bound Token (SBT) - Non-transferable profile
        _mint(msg.sender, profileId);
        
        emit ProfileCreated(msg.sender, profileId, _username, _university);
        emit ReputationUpdated(msg.sender, 100, "Registration");
    }
    
    /**
     * @dev Share educational content
     */
    function shareKnowledge(
        string calldata _title,
        string calldata _content,
        string calldata _ipfsHash,
        StudyCategory _category
    ) external onlyRegistered returns (uint128 postId) {
        if (bytes(_content).length == 0) revert InvalidInput();
        if (bytes(_title).length == 0) revert InvalidInput();
        
        postId = _nextPostId++;
        
        posts[postId] = StudyPost({
            id: postId,
            tipAmount: 0,
            likeCount: 0,
            timestamp: uint32(block.timestamp),
            author: msg.sender,
            title: _title,
            content: _content,
            ipfsHash: _ipfsHash,
            category: _category,
            isActive: true
        });
        
        userPosts[msg.sender].push(postId);
        
        // Update author profile
        profiles[msg.sender].totalPosts++;
        profiles[msg.sender].reputationScore += 10; // Reputation boost for posting
        profiles[msg.sender].lastActivityTime = uint32(block.timestamp);
        
        emit ContentShared(postId, msg.sender, _category, _title);
        emit ReputationUpdated(msg.sender, profiles[msg.sender].reputationScore, "Content Posted");
    }
    
    /**
     * @dev Tip content creator with HLUSD
     */
    function appreciateContent(uint128 _postId) 
        external 
        payable 
        validPost(_postId) 
        nonReentrant 
    {
        if (msg.value < MIN_TIP) revert InsufficientPayment();
        if (posts[_postId].author == msg.sender) revert SelfInteractionNotAllowed();
        if (hasLiked[msg.sender][_postId]) revert AlreadyLiked();
        
        address author = posts[_postId].author;
        uint256 platformFee = (msg.value * PLATFORM_FEE_RATE) / 10000;
        uint256 authorAmount = msg.value - platformFee;
        
        // Update post data
        hasLiked[msg.sender][_postId] = true;
        posts[_postId].likeCount++;
        posts[_postId].tipAmount += uint64(msg.value);
        
        // Update author profile
        profiles[author].totalEarnings += uint64(authorAmount);
        profiles[author].reputationScore += uint128((msg.value / MIN_TIP) * 2); // 2 rep per tip
        profiles[author].lastActivityTime = uint32(block.timestamp);
        
        // Transfer payments
        payable(author).transfer(authorAmount);
        payable(treasuryWallet).transfer(platformFee);
        
        emit ContentAppreciated(msg.sender, author, _postId, msg.value);
        emit ReputationUpdated(author, profiles[author].reputationScore, "Content Appreciated");
    }
    
    /**
     * @dev Post a gig for students to complete
     */
    function postGig(
        string calldata _title,
        string calldata _description,
        uint32 _deadline
    ) external payable onlyRegistered returns (uint128 gigId) {
        if (msg.value < MIN_GIG_PAYMENT) revert InsufficientPayment();
        if (_deadline <= block.timestamp) revert InvalidInput();
        if (bytes(_title).length == 0) revert InvalidInput();
        
        gigId = _nextGigId++;
        
        gigs[gigId] = StudyGig({
            gigId: gigId,
            payment: uint64(msg.value),
            deadline: _deadline,
            createdAt: uint32(block.timestamp),
            client: msg.sender,
            freelancer: address(0),
            title: _title,
            description: _description,
            deliverableHash: "",
            status: GigStatus.OPEN,
            isDisputed: false
        });
        
        userGigs[msg.sender].push(gigId);
        
        emit GigPosted(gigId, msg.sender, _title, msg.value);
    }
    
    /**
     * @dev Accept a gig as freelancer
     */
    function acceptGig(uint128 _gigId) external onlyRegistered {
        StudyGig storage gig = gigs[_gigId];
        if (gig.client == address(0)) revert PostNotFound(); // Gig doesn't exist
        if (gig.status != GigStatus.OPEN) revert InvalidInput();
        if (gig.client == msg.sender) revert SelfInteractionNotAllowed();
        if (profiles[msg.sender].reputationScore < 50) revert InsufficientPayment(); // Need min reputation
        
        gig.status = GigStatus.ASSIGNED;
        gig.freelancer = msg.sender;
        
        userGigs[msg.sender].push(_gigId);
        
        emit GigAssigned(_gigId, msg.sender);
    }
    
    /**
     * @dev Submit completed work for gig
     */
    function submitGigWork(
        uint128 _gigId,
        string calldata _deliverableHash
    ) external {
        StudyGig storage gig = gigs[_gigId];
        if (gig.freelancer != msg.sender) revert SelfInteractionNotAllowed();
        if (gig.status != GigStatus.ASSIGNED) revert InvalidInput();
        if (bytes(_deliverableHash).length == 0) revert InvalidInput();
        
        gig.status = GigStatus.SUBMITTED;
        gig.deliverableHash = _deliverableHash;
    }
    
    /**
     * @dev Client approves gig and releases payment
     */
    function approveGigCompletion(uint128 _gigId) external nonReentrant {
        StudyGig storage gig = gigs[_gigId];
        if (gig.client != msg.sender) revert SelfInteractionNotAllowed();
        if (gig.status != GigStatus.SUBMITTED) revert InvalidInput();
        
        uint256 platformFee = (uint256(gig.payment) * PLATFORM_FEE_RATE) / 10000;
        uint256 freelancerPayment = uint256(gig.payment) - platformFee;
        
        // Update freelancer profile
        profiles[gig.freelancer].totalEarnings += uint64(freelancerPayment);
        profiles[gig.freelancer].completedGigs++;
        profiles[gig.freelancer].reputationScore += 25; // Major reputation boost
        profiles[gig.freelancer].lastActivityTime = uint32(block.timestamp);
        
        gig.status = GigStatus.COMPLETED;
        
        // Release payments
        payable(gig.freelancer).transfer(freelancerPayment);
        payable(treasuryWallet).transfer(platformFee);
        
        emit GigCompleted(_gigId, gig.freelancer, freelancerPayment);
        emit ReputationUpdated(gig.freelancer, profiles[gig.freelancer].reputationScore, "Gig Completed");
    }
    
    // ============ VIEW FUNCTIONS ============
    
    /**
     * @dev Get complete user dashboard data
     */
    function getUserDashboard(address _user) external view returns (
        StudentProfile memory profile,
        uint128[] memory postIds,
        uint128[] memory gigIds
    ) {
        return (
            profiles[_user],
            userPosts[_user],
            userGigs[_user]
        );
    }
    
    /**
     * @dev Get recent posts by category
     */
    function getRecentPosts(StudyCategory _category, uint256 _limit) 
        external 
        view 
        returns (uint128[] memory) 
    {
        uint128[] memory recentPosts = new uint128[](_limit);
        uint256 found = 0;
        uint128 currentPostId = _nextPostId - 1;
        
        for (uint128 i = currentPostId; i > 0 && found < _limit; i--) {
            if (posts[i].category == _category && posts[i].isActive) {
                recentPosts[found] = i;
                found++;
            }
        }
        
        // Resize array to actual found posts
        uint128[] memory result = new uint128[](found);
        for (uint256 j = 0; j < found; j++) {
            result[j] = recentPosts[j];
        }
        
        return result;
    }
    
    /**
     * @dev Get available gigs
     */
    function getAvailableGigs(uint256 _limit) external view returns (uint128[] memory) {
        uint128[] memory availableGigs = new uint128[](_limit);
        uint256 found = 0;
        uint128 currentGigId = _nextGigId - 1;
        
        for (uint128 i = currentGigId; i > 0 && found < _limit; i--) {
            if (gigs[i].status == GigStatus.OPEN && gigs[i].deadline > block.timestamp) {
                availableGigs[found] = i;
                found++;
            }
        }
        
        // Resize array
        uint128[] memory result = new uint128[](found);
        for (uint256 j = 0; j < found; j++) {
            result[j] = availableGigs[j];
        }
        
        return result;
    }
    
    // ============ ADMIN FUNCTIONS ============
    
    /**
     * @dev Update treasury wallet
     */
    function updateTreasuryWallet(address _newTreasury) external onlyOwner {
        if (_newTreasury == address(0)) revert InvalidInput();
        treasuryWallet = _newTreasury;
    }
    
    /**
     * @dev Verify student profile (admin only)
     */
    function verifyStudent(address _student) external onlyOwner {
        if (profiles[_student].profileId == 0) revert NotRegistered();
        profiles[_student].isVerified = true;
        profiles[_student].reputationScore += 50; // Verification bonus
        
        emit ReputationUpdated(_student, profiles[_student].reputationScore, "Profile Verified");
    }
    
    // ============ SBT IMPLEMENTATION - WORKING VERSION ============
    
    /**
     * @dev Override _update to prevent transfers (Soul Bound Token)
     * This is the correct way to implement SBTs in OpenZeppelin v5
     */
    function _update(address to, uint256 tokenId, address auth)
        internal
        virtual
        override
        returns (address)
    {
        address from = _ownerOf(tokenId);
        
        // Allow minting (from == address(0)) and burning (to == address(0))
        // But prevent transfers (from != 0 && to != 0)
        if (from != address(0) && to != address(0)) {
            revert NonTransferable();
        }
        
        return super._update(to, tokenId, auth);
    }
    
    // ============ REQUIRED OVERRIDES FOR OPENZEPPELIN V5 ============
    
    function tokenURI(uint256 tokenId) 
        public 
        view 
        override(ERC721, ERC721URIStorage) 
        returns (string memory) 
    {
        return super.tokenURI(tokenId);
    }
    
    function supportsInterface(bytes4 interfaceId)
        public
        view
        override(ERC721, ERC721URIStorage)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }
}
