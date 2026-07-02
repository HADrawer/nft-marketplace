const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  const [deployer] = await hre.ethers.getSigners();

  const deploymentsPath = path.join(
    __dirname,
    "..",
    "deployments",
    "localhost.json"
  );

  const dbPath = path.join(__dirname, "..", "server", "db.json");

  if (!fs.existsSync(deploymentsPath)) {
    throw new Error("deployments/localhost.json not found. Run deploy.js first.");
  }

  const deployments = JSON.parse(fs.readFileSync(deploymentsPath, "utf8"));

  const sampleNFT = await hre.ethers.getContractAt(
    "SampleNFT",
    deployments.sampleNFT
  );

  const marketplace = await hre.ethers.getContractAt(
    "Marketplace",
    deployments.marketplace
  );

  console.log("Using SampleNFT:", deployments.sampleNFT);
  console.log("Using Marketplace:", deployments.marketplace);
  console.log("Minting NFTs to:", deployer.address);

  const nftMetadata = [
    "http://localhost:8080/metadata/cyber-knight.json",
    "http://localhost:8080/metadata/neon-samurai.json",
    "http://localhost:8080/metadata/pixel-dragon.json",
  ];

  const mintedNFTs = [];

  for (let i = 0; i < nftMetadata.length; i++) {
    const tokenId = Number(await sampleNFT.nextTokenId());

    const tx = await sampleNFT.mint(deployer.address, nftMetadata[i]);
    await tx.wait();

    mintedNFTs.push({
      id: `${deployments.sampleNFT.toLowerCase()}-${tokenId}`,
      contractAddress: deployments.sampleNFT,
      tokenId,
      listingId: null,
      createdAt: new Date().toISOString(),
    });

    console.log(`Minted NFT tokenId ${tokenId}`);
  }

  const tokenIdForSale = mintedNFTs[0].tokenId;
  const price = hre.ethers.parseEther("1");

  console.log("Approving Marketplace to transfer tokenId:", tokenIdForSale);

  const approveTx = await sampleNFT.approve(
    deployments.marketplace,
    tokenIdForSale
  );

  await approveTx.wait();

  const listingId = Number(await marketplace.nextListingId());

  console.log("Listing NFT for sale...");

  const listTx = await marketplace.listNFT(
    deployments.sampleNFT,
    tokenIdForSale,
    price
  );

  await listTx.wait();

  mintedNFTs[0].listingId = listingId;

  // Important:
  // Only add two NFTs to the website database.
  // The third NFT remains minted on-chain but not submitted to the platform.
  const nftsForDatabase = [mintedNFTs[0], mintedNFTs[1]];

  fs.writeFileSync(
    dbPath,
    JSON.stringify(
      {
        nfts: nftsForDatabase,
      },
      null,
      2
    )
  );

  console.log(`NFT tokenId ${tokenIdForSale} listed for 1 ETH`);
  console.log("Only tokenId 0 and tokenId 1 saved to server/db.json");
  console.log("tokenId 2 is minted but left for Submit NFT testing");
  console.log("Submit testing data:");
  console.log("Contract Address:", deployments.sampleNFT);
  console.log("Token ID:", mintedNFTs[2].tokenId);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});