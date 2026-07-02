const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const hre = require("hardhat");

const app = express();
const PORT = 8080;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const dbPath = path.join(__dirname, "db.json");
const deploymentsPath = path.join(
  __dirname,
  "..",
  "deployments",
  "localhost.json"
);

const erc721Abi = [
  "function ownerOf(uint256 tokenId) view returns (address)",
  "function tokenURI(uint256 tokenId) view returns (string)",
  "event Transfer(address indexed from, address indexed to, uint256 indexed tokenId)",
];

function readDB() {
  if (!fs.existsSync(dbPath)) {
    return { nfts: [] };
  }

  return JSON.parse(fs.readFileSync(dbPath, "utf8"));
}

function writeDB(data) {
  fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));
}

function getDeployments() {
  if (!fs.existsSync(deploymentsPath)) {
    throw new Error("deployments/localhost.json not found. Run deploy.js first.");
  }

  return JSON.parse(fs.readFileSync(deploymentsPath, "utf8"));
}

async function getContracts() {
  const deployments = getDeployments();

  const provider = new hre.ethers.JsonRpcProvider("http://127.0.0.1:8545");

  const sampleNFT = await hre.ethers.getContractAt(
    "SampleNFT",
    deployments.sampleNFT,
    provider
  );

  const marketplace = await hre.ethers.getContractAt(
    "Marketplace",
    deployments.marketplace,
    provider
  );

  return {
    provider,
    sampleNFT,
    marketplace,
    deployments,
  };
}

async function getTransferHistory(nftRecord) {
  const { provider } = await getContracts();

  const nftContract = new hre.ethers.Contract(
    nftRecord.contractAddress,
    erc721Abi,
    provider
  );

  const tokenId = Number(nftRecord.tokenId);

  const filter = nftContract.filters.Transfer(null, null, tokenId);

  const events = await nftContract.queryFilter(filter, 0, "latest");

  const history = await Promise.all(
    events.map(async (event) => {
      const block = await provider.getBlock(event.blockNumber);

      return {
        from: event.args.from,
        to: event.args.to,
        tokenId: Number(event.args.tokenId),
        transactionHash: event.transactionHash,
        blockNumber: event.blockNumber,
        timestamp: block ? new Date(block.timestamp * 1000).toISOString() : null,
      };
    })
  );

  return history.reverse();
}

async function findActiveListing(marketplace, nftContractAddress, tokenId) {
  const nextListingId = await marketplace.nextListingId();

  for (let i = Number(nextListingId) - 1; i >= 0; i--) {
    const chainListing = await marketplace.listings(i);

    const sameContract =
      chainListing.nftContract.toLowerCase() ===
      nftContractAddress.toLowerCase();

    const sameToken =
      chainListing.tokenId.toString() === tokenId.toString();

    if (sameContract && sameToken && chainListing.active) {
      return {
        listingId: i,
        seller: chainListing.seller,
        nftContract: chainListing.nftContract,
        tokenId: Number(chainListing.tokenId),
        priceWei: chainListing.price.toString(),
        priceEth: hre.ethers.formatEther(chainListing.price),
        active: chainListing.active,
      };
    }
  }

  return null;
}

async function buildNFTResponse(nftRecord) {
  const { sampleNFT, marketplace, deployments } = await getContracts();

  const tokenId = Number(nftRecord.tokenId);

  let owner = null;
  let tokenURI = null;
  let metadata = null;

  try {
    owner = await sampleNFT.ownerOf(tokenId);
    tokenURI = await sampleNFT.tokenURI(tokenId);

    if (tokenURI) {
      try {
        const metadataResponse = await fetch(tokenURI);

        if (!metadataResponse.ok) {
          throw new Error(`Metadata request failed: ${metadataResponse.status}`);
        }

        metadata = await metadataResponse.json();
      } catch (error) {
        console.error(
          `Failed to fetch metadata for tokenId ${tokenId}:`,
          error.message
        );
        metadata = null;
      }
    }
  } catch (error) {
    console.error(`Failed to read NFT tokenId ${tokenId}:`, error.message);
    owner = null;
    tokenURI = null;
  }

  let listing = null;

  try {
    listing = await findActiveListing(
      marketplace,
      nftRecord.contractAddress,
      tokenId
    );
  } catch (error) {
    console.error(
      `Failed to find active listing for tokenId ${tokenId}:`,
      error.message
    );
    listing = null;
  }

  return {
    id: nftRecord.id,
    contractAddress: nftRecord.contractAddress,
    marketplaceAddress: deployments.marketplace,
    tokenId,
    tokenURI,
    name: metadata?.name || `NFT #${tokenId}`,
    description: metadata?.description || "",
    image: metadata?.image || null,
    owner,
    listing,
    createdAt: nftRecord.createdAt,
  };
}

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    message: "NFT Marketplace server is running",
  });
});

app.get("/api/nfts", async (req, res) => {
  try {
    const db = readDB();

    const nfts = await Promise.all(
      db.nfts.map((nftRecord) => buildNFTResponse(nftRecord))
    );

    res.json(nfts);
  } catch (error) {
    res.status(500).json({
      error: "Failed to load NFTs",
      details: error.message,
    });
  }
});

app.get("/api/nfts/:id", async (req, res) => {
  try {
    const db = readDB();

    const nftRecord = db.nfts.find((nft) => nft.id === req.params.id);

    if (!nftRecord) {
      return res.status(404).json({
        error: "NFT not found",
      });
    }

    const nft = await buildNFTResponse(nftRecord);

    res.json(nft);
  } catch (error) {
    res.status(500).json({
      error: "Failed to load NFT",
      details: error.message,
    });
  }
});

app.get("/api/nfts/:id/transfers", async (req, res) => {
  try {
    const db = readDB();

    const nftRecord = db.nfts.find((nft) => nft.id === req.params.id);

    if (!nftRecord) {
      return res.status(404).json({
        error: "NFT not found",
      });
    }

    const history = await getTransferHistory(nftRecord);

    res.json(history);
  } catch (error) {
    res.status(500).json({
      error: "Failed to load transfer history",
      details: error.message,
    });
  }
});

app.post("/api/nfts", async (req, res) => {
  try {
    const { contractAddress, tokenId } = req.body;

    if (!contractAddress || tokenId === undefined || tokenId === "") {
      return res.status(400).json({
        error: "contractAddress and tokenId are required",
      });
    }

    const db = readDB();

    const exists = db.nfts.some(
      (nft) =>
        nft.contractAddress.toLowerCase() === contractAddress.toLowerCase() &&
        Number(nft.tokenId) === Number(tokenId)
    );

    if (exists) {
      return res.status(409).json({
        error: "NFT already exists in database",
      });
    }

    const newNFT = {
      id: `${contractAddress.toLowerCase()}-${tokenId}`,
      contractAddress,
      tokenId: Number(tokenId),
      listingId: null,
      createdAt: new Date().toISOString(),
    };

    db.nfts.push(newNFT);
    writeDB(db);

    res.status(201).json(newNFT);
  } catch (error) {
    res.status(500).json({
      error: "Failed to submit NFT",
      details: error.message,
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});