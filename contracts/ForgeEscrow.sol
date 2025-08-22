// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";

contract ForgeEscrow is ReentrancyGuard, Ownable {
    IERC20 public arcadiaToken;
    
    struct Bounty {
        string repoName;
        string issueId;
        uint256 amount;
        address creator;
        address assignee;
        BountyStatus status;
        uint256 createdAt;
        uint256 expiresAt;
        string metadata;
    }
    
    enum BountyStatus { Open, Assigned, Completed, Paid, Expired, Cancelled }
    
    mapping(string => Bounty) public bounties;
    mapping(address => string[]) public userBounties;
    mapping(address => uint256) public userBalance;
    
    uint256 public totalBounties;
    uint256 public totalVolume;
    uint256 public platformFee = 200; // 2% (200 basis points)
    uint256 public constant BASIS_POINTS = 10000;
    
    event BountyCreated(string indexed bountyId, string repoName, string issueId, uint256 amount, address creator);
    event BountyAssigned(string indexed bountyId, address assignee);
    event BountyCompleted(string indexed bountyId, address assignee);
    event BountyPaid(string indexed bountyId, address assignee, uint256 amount);
    event BountyExpired(string indexed bountyId);
    event BountyCancelled(string indexed bountyId, address creator);
    
    constructor(address _arcadiaToken) {
        arcadiaToken = IERC20(_arcadiaToken);
    }
    
    modifier onlyBountyCreator(string memory bountyId) {
        require(bounties[bountyId].creator == msg.sender, "Only bounty creator can call this");
        _;
    }
    
    modifier onlyBountyAssignee(string memory bountyId) {
        require(bounties[bountyId].assignee == msg.sender, "Only bounty assignee can call this");
        _;
    }
    
    modifier bountyExists(string memory bountyId) {
        require(bounties[bountyId].creator != address(0), "Bounty does not exist");
        _;
    }
    
    modifier bountyNotExpired(string memory bountyId) {
        require(block.timestamp < bounties[bountyId].expiresAt, "Bounty has expired");
        _;
    }
    
    function createBounty(
        string memory bountyId,
        string memory repoName,
        string memory issueId,
        uint256 amount,
        uint256 expiresInDays,
        string memory metadata
    ) external nonReentrant {
        require(bounties[bountyId].creator == address(0), "Bounty ID already exists");
        require(amount > 0, "Amount must be greater than 0");
        require(expiresInDays > 0 && expiresInDays <= 365, "Invalid expiration period");
        
        // Transfer tokens from creator to contract
        uint256 feeAmount = (amount * platformFee) / BASIS_POINTS;
        uint256 netAmount = amount - feeAmount;
        
        require(arcadiaToken.transferFrom(msg.sender, address(this), amount), "Token transfer failed");
        
        bounties[bountyId] = Bounty({
            repoName: repoName,
            issueId: issueId,
            amount: netAmount,
            creator: msg.sender,
            assignee: address(0),
            status: BountyStatus.Open,
            createdAt: block.timestamp,
            expiresAt: block.timestamp + (expiresInDays * 1 days),
            metadata: metadata
        });
        
        userBounties[msg.sender].push(bountyId);
        totalBounties++;
        totalVolume += amount;
        
        emit BountyCreated(bountyId, repoName, issueId, amount, msg.sender);
    }
    
    function assignBounty(string memory bountyId, address assignee) 
        external 
        bountyExists(bountyId)
        bountyNotExpired(bountyId)
        onlyBountyCreator(bountyId)
    {
        Bounty storage bounty = bounties[bountyId];
        require(bounty.status == BountyStatus.Open, "Bounty is not open");
        require(assignee != address(0), "Invalid assignee address");
        
        bounty.assignee = assignee;
        bounty.status = BountyStatus.Assigned;
        
        emit BountyAssigned(bountyId, assignee);
    }
    
    function completeBounty(string memory bountyId) 
        external 
        bountyExists(bountyId)
        bountyNotExpired(bountyId)
        onlyBountyAssignee(bountyId)
    {
        Bounty storage bounty = bounties[bountyId];
        require(bounty.status == BountyStatus.Assigned, "Bounty is not assigned");
        
        bounty.status = BountyStatus.Completed;
        
        emit BountyCompleted(bountyId, msg.sender);
    }
    
    function payBounty(string memory bountyId) 
        external 
        bountyExists(bountyId)
        onlyBountyCreator(bountyId)
    {
        Bounty storage bounty = bounties[bountyId];
        require(bounty.status == BountyStatus.Completed, "Bounty is not completed");
        
        bounty.status = BountyStatus.Paid;
        
        // Transfer tokens to assignee
        require(arcadiaToken.transfer(bounty.assignee, bounty.amount), "Payment transfer failed");
        
        emit BountyPaid(bountyId, bounty.assignee, bounty.amount);
    }
    
    function cancelBounty(string memory bountyId) 
        external 
        bountyExists(bountyId)
        bountyNotExpired(bountyId)
        onlyBountyCreator(bountyId)
    {
        Bounty storage bounty = bounties[bountyId];
        require(bounty.status == BountyStatus.Open, "Bounty cannot be cancelled");
        
        bounty.status = BountyStatus.Cancelled;
        
        // Refund tokens to creator (minus platform fee)
        uint256 refundAmount = bounty.amount;
        require(arcadiaToken.transfer(bounty.creator, refundAmount), "Refund transfer failed");
        
        emit BountyCancelled(bountyId, msg.sender);
    }
    
    function expireBounty(string memory bountyId) 
        external 
        bountyExists(bountyId)
    {
        Bounty storage bounty = bounties[bountyId];
        require(block.timestamp >= bounty.expiresAt, "Bounty has not expired yet");
        require(bounty.status == BountyStatus.Open, "Bounty is not open");
        
        bounty.status = BountyStatus.Expired;
        
        // Refund tokens to creator (minus platform fee)
        uint256 refundAmount = bounty.amount;
        require(arcadiaToken.transfer(bounty.creator, refundAmount), "Refund transfer failed");
        
        emit BountyExpired(bountyId);
    }
    
    function getBounty(string memory bountyId) external view returns (Bounty memory) {
        return bounties[bountyId];
    }
    
    function getUserBounties(address user) external view returns (string[] memory) {
        return userBounties[user];
    }
    
    function getBountyCount() external view returns (uint256) {
        return totalBounties;
    }
    
    function getTotalVolume() external view returns (uint256) {
        return totalVolume;
    }
    
    function setPlatformFee(uint256 newFee) external onlyOwner {
        require(newFee <= 1000, "Fee cannot exceed 10%");
        platformFee = newFee;
    }
    
    function withdrawFees() external onlyOwner {
        uint256 balance = arcadiaToken.balanceOf(address(this));
        require(balance > 0, "No fees to withdraw");
        require(arcadiaToken.transfer(owner(), balance), "Fee withdrawal failed");
    }
    
    function emergencyWithdraw() external onlyOwner {
        uint256 balance = arcadiaToken.balanceOf(address(this));
        require(balance > 0, "No tokens to withdraw");
        require(arcadiaToken.transfer(owner(), balance), "Emergency withdrawal failed");
    }
}
