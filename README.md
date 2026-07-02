# 👑 Hashem, The King of Programming 👑

> Built with precision, patience, and strong engineering energy.  
> A marketplace crafted by a developer who turns complex blockchain ideas into working software.

# NFT Marketplace

## Quick Start Commands

### 1. Install dependencies

From the project root:

```bash
npm install
```

Then install frontend dependencies:

```bash
cd frontend
npm install
cd ..
```

### 2. Start the local blockchain

Open Terminal 1:

```bash
npx hardhat node
```

Keep this terminal running.

### 3. Deploy contracts and create sample data

Open Terminal 2 from the project root:

```bash
npm run compile
npm run deploy
npm run samples
npm run serve
```

Keep this terminal running after `npm run serve`.

### 4. Start the frontend

Open Terminal 3:

```bash
cd frontend
npm run dev
```

Open the website:

```txt
http://localhost:5173
```

Backend API:

```txt
http://localhost:8080/api/nfts
```

---

# Project Overview

This project is a thematic NFT marketplace built for ERC721 NFTs on Ethereum using a local Hardhat blockchain.

The platform allows users to:

- Explore NFTs submitted to the platform
- View NFT details
- Connect a MetaMask wallet
- Submit existing ERC721 NFTs by contract address and token ID
- View owned NFTs in a portfolio page
- List owned NFTs for sale
- Buy listed NFTs
- Cancel active listings
- View NFT transfer history from blockchain events

The project uses a local blockchain for development and testing. The smart contracts are deployed locally using Hardhat.

---

# Tech Stack

```txt
Solidity
Hardhat
OpenZeppelin
Node.js
Express.js
React
Vite
Ethers v6
MetaMask
JSON database
```

---

# Project Structure

```txt
nft-marketplace/
├── contracts/
│   ├── SampleNFT.sol
│   └── Marketplace.sol
│
├── scripts/
│   ├── deploy.js
│   └── samples.js
│
├── deployments/
│   └── localhost.json
│
├── server/
│   ├── server.js
│   ├── db.json
│   └── public/
│       └── metadata/
│           ├── cyber-knight.json
│           ├── neon-samurai.json
│           └── pixel-dragon.json
│
├── frontend/
│   └── React application
│
├── hardhat.config.js
├── package.json
└── README.md
```

---

# Smart Contracts

## SampleNFT.sol

`SampleNFT.sol` is an ERC721 NFT contract used to mint sample NFTs for the marketplace.

It uses OpenZeppelin:

```txt
ERC721URIStorage
Ownable
```

Main functionality:

```solidity
function mint(address to, string memory tokenURI) public onlyOwner returns (uint256)
```

This function mints a new NFT to an address and assigns a token URI.

The contract inherits ERC721 functionality such as:

```txt
ownerOf
tokenURI
approve
getApproved
safeTransferFrom
Transfer events
```

These functions are inherited from OpenZeppelin and are not manually implemented.

---

## Marketplace.sol

`Marketplace.sol` handles listing, buying, and canceling NFT sales.

Main struct:

```solidity
struct Listing {
    address seller;
    address nftContract;
    uint256 tokenId;
    uint256 price;
    bool active;
}
```

Main functions:

```solidity
listNFT(address nftContract, uint256 tokenId, uint256 price)
buyNFT(uint256 listingId)
cancelListing(uint256 listingId)
```

### listNFT

Allows an NFT owner to list their NFT for a fixed ETH price.

Before listing, the user must approve the marketplace contract to transfer the NFT.

### buyNFT

Allows another wallet to buy a listed NFT.

The function checks:

```txt
The listing is active
The buyer sent the correct ETH amount
The seller is not buying their own NFT
```

After purchase:

```txt
The listing becomes inactive
The NFT is transferred to the buyer
The ETH is transferred to the seller
```

### cancelListing

Allows the seller to cancel an active listing.

After cancellation, the listing becomes inactive and the NFT is no longer available for sale.

---

# Backend

The backend is an Express server running on:

```txt
http://localhost:8080
```

The backend uses a lightweight JSON database:

```txt
server/db.json
```

The database stores manually submitted NFTs using:

```txt
contractAddress
tokenId
createdAt
```

The backend reads live blockchain data such as:

```txt
Current owner
Token URI
Metadata
Active listing
Transfer history
```

---

# API Endpoints

## Health Check

```txt
GET /api/health
```

Returns server status.

---

## Get All NFTs

```txt
GET /api/nfts
```

Returns all NFTs stored in the platform database, with live blockchain information.

---

## Get NFT Details

```txt
GET /api/nfts/:id
```

Returns one NFT by ID.

---

## Submit NFT

```txt
POST /api/nfts
```

Request body:

```json
{
  "contractAddress": "0x...",
  "tokenId": 2
}
```

This adds an existing ERC721 NFT to the platform database.

The NFT must exist on the blockchain, but the user does not need to be the owner just to submit it to the platform.

Only the real owner can list it for sale.

---

## Get Transfer History

```txt
GET /api/nfts/:id/transfers
```

Returns ERC721 `Transfer` events for the NFT.

This includes:

```txt
Mint transfer
Buyer transfer
Future transfers
Transaction hash
Block number
Timestamp
```

---

# Frontend Pages

## Welcome Page

The welcome page introduces the marketplace and displays featured NFTs.

It includes:

```txt
Marketplace title
Description
Explore button
Connect Wallet button
Featured NFTs
```

Featured NFTs are selected from submitted NFTs. If a listed NFT is available, it is displayed first.

---

## Explore Page

The Explore page displays NFTs submitted to the marketplace.

It includes:

```txt
NFT image
NFT name
Token ID
Price status
Submit NFT button
Load More button
```

The page uses a simple Load More system to avoid showing all NFTs at once.

---

## Submit NFT Page

The Submit NFT page allows users to add an existing ERC721 NFT to the platform.

The user provides:

```txt
ERC721 contract address
Token ID
```

After submission, the NFT appears in Explore and can be viewed by all users.

---

## NFT Details Page

The NFT Details page displays:

```txt
NFT image
Name
Description
Token ID
Contract address
Marketplace address
Current owner
Token URI
Listing status
Transfer history
```

Depending on the connected wallet and NFT status, the page displays different actions:

```txt
Not connected = Connect Wallet
Owner + Not listed = List for Sale
Seller + Listed = Cancel Listing
Not owner + Listed = Buy NFT
Not owner + Not listed = Not for Sale
```

---

## Portfolio Page

The Portfolio page is available after connecting a wallet.

It displays NFTs from the platform database that are owned by the connected wallet.

The page reads ownership directly from the ERC721 contract using `ownerOf`.

---

# Wallet Connection

The project supports MetaMask browser extension.

The local blockchain uses:

```txt
Network Name: Hardhat Localhost
RPC URL: http://127.0.0.1:8545
Chain ID: 31337
Currency Symbol: ETH
```

The frontend automatically attempts to connect or switch to the Hardhat local network.

---

# MetaMask Setup

1. Open MetaMask.
2. Add a custom network.
3. Use the following values:

```txt
Network Name: Hardhat Localhost
RPC URL: http://127.0.0.1:8545
Chain ID: 31337
Currency Symbol: ETH
```

4. Import one or more Hardhat accounts using private keys printed in the `npx hardhat node` terminal.

Important:

```txt
Hardhat accounts are for local development only.
Never use real wallets or real private keys in this project.
```

---

# Sample NFTs

The sample script deploys three sample NFTs.

Two NFTs are added to the website database.

One NFT is minted on-chain but intentionally not added to the database so it can be submitted manually from the Submit NFT page.

| Token ID | Name | Database Status | Sale Status |
|---|---|---|---|
| 0 | Cyber Knight | Added to database | Listed for 1 ETH |
| 1 | Neon Samurai | Added to database | Not listed |
| 2 | Pixel Dragon | Minted only | Available for Submit NFT testing |

To submit token ID 2 manually:

```txt
Contract Address: Use sampleNFT address from deployments/localhost.json
Token ID: 2
```

---

# How to Use the Marketplace

## 1. Explore NFTs

Open:

```txt
http://localhost:5173/explore
```

The page displays all NFTs currently referenced in the platform database.

---

## 2. Submit an NFT

Open:

```txt
http://localhost:5173/submit
```

Enter:

```txt
Contract address
Token ID
```

The NFT must already exist on the blockchain.

After submission, it appears in Explore.

---

## 3. Connect Wallet

Click:

```txt
Connect Wallet
```

Use MetaMask and connect to Hardhat Localhost.

---

## 4. View Portfolio

Open:

```txt
http://localhost:5173/portfolio
```

The page displays NFTs owned by the connected wallet.

---

## 5. List NFT for Sale

Open the NFT Details page for an NFT owned by the connected wallet.

Enter a price in ETH and click:

```txt
List for Sale
```

MetaMask will ask for confirmation.

The first listing may require:

```txt
Approve Marketplace
List NFT
```

---

## 6. Buy NFT

Switch to another MetaMask account.

Open a listed NFT and click:

```txt
Buy
```

Confirm the transaction in MetaMask.

After purchase:

```txt
The NFT owner changes to the buyer
The listing becomes inactive
The NFT appears in the buyer portfolio
Transfer history updates
```

---

## 7. Cancel Listing

Open a listed NFT as the seller.

Click:

```txt
Cancel Listing
```

Confirm the transaction in MetaMask.

After cancellation:

```txt
The NFT becomes Not listed
Other users can no longer buy it
```

---

# Local Development Workflow

Because Hardhat local blockchain is temporary, all blockchain state disappears when the Hardhat node is closed.

If the node is restarted, run the full setup again:

```bash
npx hardhat node
```

Then in another terminal:

```bash
npm run deploy
npm run samples
npm run serve
```

Then start the frontend:

```bash
cd frontend
npm run dev
```

---

# Deployment to a Local Blockchain

Step by step:

```bash
npm install
cd frontend
npm install
cd ..
npx hardhat node
```

In another terminal:

```bash
npm run compile
npm run deploy
npm run samples
npm run serve
```

In another terminal:

```bash
cd frontend
npm run dev
```

The website will be available at:

```txt
http://localhost:5173
```

The backend will be available at:

```txt
http://localhost:8080
```

---

# Deployment to a Testnet

The project can be deployed to an Ethereum testnet by updating `hardhat.config.js`.

Example testnet configuration:

```js
require("@nomicfoundation/hardhat-toolbox");

module.exports = {
  solidity: "0.8.20",
  networks: {
    sepolia: {
      url: "YOUR_SEPOLIA_RPC_URL",
      accounts: ["YOUR_TESTNET_PRIVATE_KEY"]
    }
  }
};
```

Install dependencies if needed:

```bash
npm install dotenv
```

Use environment variables for private keys.

Example `.env`:

```txt
SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/YOUR_KEY
PRIVATE_KEY=your_testnet_private_key
```

Never commit `.env` to GitHub.

Deploy to testnet:

```bash
npx hardhat run scripts/deploy.js --network sepolia
```

After deployment, update the frontend and backend provider URLs to use the selected testnet RPC.

For this submission, the project is designed and tested on Hardhat Localhost.

---

# NPM Scripts

The root project uses:

```json
{
  "compile": "hardhat compile",
  "deploy": "hardhat run scripts/deploy.js --network localhost",
  "samples": "hardhat run scripts/samples.js --network localhost",
  "serve": "node server/server.js"
}
```

Frontend:

```bash
cd frontend
npm run dev
```

---

# Important Notes

## Hardhat Localhost

Hardhat local blockchain resets when the node is stopped.

This means:

```txt
Contracts disappear
NFT ownership resets
Listings disappear
Transfer history resets
```

Run `deploy` and `samples` again after restarting the node.

---

## Database

The JSON database stores which NFTs are referenced by the platform.

It does not store ownership.

Ownership is always read from the ERC721 contract.

---

## Listing State

The marketplace contract stores listing information.

The backend checks the latest active listing for each NFT by reading from the smart contract.

---

## Transfer History

Transfer history is not stored manually.

It is read from the ERC721 `Transfer` event on-chain.

---

# Known Limitations

```txt
The project currently focuses on Hardhat Localhost.
Mobile wallet support through WalletConnect is not implemented.
Auction support is not implemented.
Submit NFT range is not implemented.
The database is a simple JSON file.
The project is for educational and local testing purposes.
```

---

# Future Improvements

```txt
Add WalletConnect support
Add NFT range submission
Add auction listings
Add advanced Explore filters
Add image upload support
Add testnet deployment guide with screenshots
Add persistent database such as PostgreSQL
Add event indexing for better performance
```

---

# Final Feature Checklist

```txt
Welcome page
Explore page
Submit NFT page
NFT details page
Portfolio page
Wallet connection
Buy NFT
List NFT for sale
Cancel listing
Transfer history
Sample NFTs
Local blockchain deployment
Backend server
JSON database
README documentation
```

---

# Author

```txt
Hashem
Software Engineering
NFT Marketplace Project
```