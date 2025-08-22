// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Counters.sol";
import "@openzeppelin/contracts/utils/Strings.sol";

contract ForgeBadges is ERC721, ERC721URIStorage, Ownable {
    using Counters for Counters.Counter;
    using Strings for uint256;
    
    Counters.Counter private _tokenIds;
    
    struct Badge {
        string name;
        string description;
        BadgeType badgeType;
        uint256 level;
        uint256 mintedAt;
        string metadataURI;
    }
    
    enum BadgeType { 
        Contributor,    // За количество коммитов
        Maintainer,     // За поддержку проектов
        Security,       // За найденные уязвимости
        Performance,    // За оптимизацию
        Innovation,     // За новые идеи
        Community,      // За помощь сообществу
        Mentor,         // За менторство
        BugHunter      // За найденные баги
    }
    
    mapping(uint256 => Badge) public badges;
    mapping(address => uint256[]) public userBadges;
    mapping(address => mapping(BadgeType => uint256)) public userBadgeLevels;
    mapping(BadgeType => uint256) public badgeTypeCounts;
    
    uint256 public constant MAX_LEVEL = 5;
    uint256 public constant MINT_PRICE = 0; // Бесплатные бейджи
    
    event BadgeMinted(uint256 indexed tokenId, address indexed to, BadgeType badgeType, uint256 level);
    event BadgeLevelUp(uint256 indexed tokenId, uint256 newLevel);
    
    constructor() ERC721("Arcadia Forge Badges", "AFB") {}
    
    modifier onlyAuthorized() {
        require(msg.sender == owner() || isAuthorizedMinter(msg.sender), "Not authorized");
        _;
    }
    
    function mintBadge(
        address to,
        BadgeType badgeType,
        uint256 level,
        string memory name,
        string memory description,
        string memory metadataURI
    ) external onlyAuthorized returns (uint256) {
        require(level > 0 && level <= MAX_LEVEL, "Invalid level");
        require(to != address(0), "Invalid recipient");
        
        _tokenIds.increment();
        uint256 newTokenId = _tokenIds.current();
        
        badges[newTokenId] = Badge({
            name: name,
            description: description,
            badgeType: badgeType,
            level: level,
            mintedAt: block.timestamp,
            metadataURI: metadataURI
        });
        
        userBadges[to].push(newTokenId);
        userBadgeLevels[to][badgeType] = level;
        badgeTypeCounts[badgeType]++;
        
        _safeMint(to, newTokenId);
        _setTokenURI(newTokenId, metadataURI);
        
        emit BadgeMinted(newTokenId, to, badgeType, level);
        
        return newTokenId;
    }
    
    function levelUpBadge(uint256 tokenId, uint256 newLevel) external onlyAuthorized {
        require(_exists(tokenId), "Badge does not exist");
        require(newLevel > badges[tokenId].level && newLevel <= MAX_LEVEL, "Invalid level");
        
        Badge storage badge = badges[tokenId];
        address owner = ownerOf(tokenId);
        
        badge.level = newLevel;
        userBadgeLevels[owner][badge.badgeType] = newLevel;
        
        emit BadgeLevelUp(tokenId, newLevel);
    }
    
    function getUserBadges(address user) external view returns (uint256[] memory) {
        return userBadges[user];
    }
    
    function getUserBadgeLevel(address user, BadgeType badgeType) external view returns (uint256) {
        return userBadgeLevels[user][badgeType];
    }
    
    function getBadgeTypeCount(BadgeType badgeType) external view returns (uint256) {
        return badgeTypeCounts[badgeType];
    }
    
    function getBadge(uint256 tokenId) external view returns (Badge memory) {
        require(_exists(tokenId), "Badge does not exist");
        return badges[tokenId];
    }
    
    function getBadgeTypeName(BadgeType badgeType) public pure returns (string memory) {
        if (badgeType == BadgeType.Contributor) return "Contributor";
        if (badgeType == BadgeType.Maintainer) return "Maintainer";
        if (badgeType == BadgeType.Security) return "Security";
        if (badgeType == BadgeType.Performance) return "Performance";
        if (badgeType == BadgeType.Innovation) return "Innovation";
        if (badgeType == BadgeType.Community) return "Community";
        if (badgeType == BadgeType.Mentor) return "Mentor";
        if (badgeType == BadgeType.BugHunter) return "Bug Hunter";
        return "Unknown";
    }
    
    function getBadgeLevelName(uint256 level) public pure returns (string memory) {
        if (level == 1) return "Bronze";
        if (level == 2) return "Silver";
        if (level == 3) return "Gold";
        if (level == 4) return "Platinum";
        if (level == 5) return "Diamond";
        return "Unknown";
    }
    
    function tokenURI(uint256 tokenId) public view override(ERC721, ERC721URIStorage) returns (string memory) {
        require(_exists(tokenId), "Badge does not exist");
        return super.tokenURI(tokenId);
    }
    
    function _burn(uint256 tokenId) internal override(ERC721, ERC721URIStorage) {
        super._burn(tokenId);
    }
    
    function _beforeTokenTransfer(address from, address to, uint256 tokenId, uint256 batchSize) internal override(ERC721) {
        super._beforeTokenTransfer(from, to, tokenId, batchSize);
    }
    
    function supportsInterface(bytes4 interfaceId) public view override(ERC721, ERC721URIStorage) returns (bool) {
        return super.supportsInterface(interfaceId);
    }
    
    function isAuthorizedMinter(address account) public view returns (bool) {
        // Здесь можно добавить логику для проверки авторизованных минтеров
        // Например, через роли или белый список
        return account == owner();
    }
    
    function addAuthorizedMinter(address minter) external onlyOwner {
        // Логика добавления авторизованного минтера
    }
    
    function removeAuthorizedMinter(address minter) external onlyOwner {
        // Логика удаления авторизованного минтера
    }
    
    function getTotalBadges() external view returns (uint256) {
        return _tokenIds.current();
    }
    
    function getBadgeStats() external view returns (
        uint256 totalBadges,
        uint256[] memory typeCounts,
        uint256[] memory levelCounts
    ) {
        totalBadges = _tokenIds.current();
        typeCounts = new uint256[](8);
        levelCounts = new uint256[](MAX_LEVEL);
        
        for (uint256 i = 0; i < 8; i++) {
            typeCounts[i] = badgeTypeCounts[BadgeType(i)];
        }
        
        // Подсчет бейджей по уровням
        for (uint256 i = 1; i <= totalBadges; i++) {
            if (_exists(i)) {
                uint256 level = badges[i].level;
                if (level > 0 && level <= MAX_LEVEL) {
                    levelCounts[level - 1]++;
                }
            }
        }
    }
}
