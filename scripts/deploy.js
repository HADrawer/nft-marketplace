const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  const [deployer] = await hre.ethers.getSigners();

  console.log("Deploying contracts with the account:", deployer.address);

  const SampleNFT = await hre.ethers.getContractFactory("SampleNFT");
  const sampleNFT = await SampleNFT.deploy();
  await sampleNFT.waitForDeployment();

  const sampleNFTAddress = await sampleNFT.getAddress();
  console.log("SampleNFT deployed to:", sampleNFTAddress);

  const Marketplace = await hre.ethers.getContractFactory("Marketplace");
  const marketplace = await Marketplace.deploy();
  await marketplace.waitForDeployment();

  const marketplaceAddress = await marketplace.getAddress();
  console.log("Marketplace deployed to:", marketplaceAddress);

  const deploymentsDir = path.join(__dirname, "..", "deployments");

  if (!fs.existsSync(deploymentsDir)) {
    fs.mkdirSync(deploymentsDir);
  }

  fs.writeFileSync(
    path.join(deploymentsDir, "localhost.json"),
    JSON.stringify(
      {
        sampleNFT: sampleNFTAddress,
        marketplace: marketplaceAddress,
      },
      null,
      2
    )
  );

  console.log("Contract addresses saved to deployments/localhost.json");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});