import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ethers } from "ethers";
import { useWallet } from "../context/WalletContext";
import { nftAbi } from "../contracts/nftAbi";

function SubmitNFT() {
  const navigate = useNavigate();
  const { signer, account, connectWallet } = useWallet();

  const [contractAddress, setContractAddress] = useState("");
  const [tokenId, setTokenId] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function getCurrentSigner() {
    if (signer) {
      return signer;
    }

    const connectedSigner = await connectWallet();

    if (!connectedSigner) {
      throw new Error("Please connect your wallet first.");
    }

    return connectedSigner;
  }

  async function handleSubmit(event) {
    event.preventDefault();

    try {
      setError("");
      setMessage("");

      if (!contractAddress || tokenId === "") {
        setError("Contract address and Token ID are required.");
        return;
      }

      if (!ethers.isAddress(contractAddress)) {
        setError("Please enter a valid contract address.");
        return;
      }

      if (Number(tokenId) < 0 || Number.isNaN(Number(tokenId))) {
        setError("Please enter a valid Token ID.");
        return;
      }

      setSubmitting(true);

      const currentSigner = await getCurrentSigner();
      const currentAccount = await currentSigner.getAddress();

      const nftContract = new ethers.Contract(
        contractAddress,
        nftAbi,
        currentSigner
      );

      const owner = await nftContract.ownerOf(tokenId);

      if (owner.toLowerCase() !== currentAccount.toLowerCase()) {
        setError("You can only submit NFTs that you own.");
        return;
      }

      const response = await fetch("http://localhost:8080/api/nfts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contractAddress,
          tokenId: Number(tokenId),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to submit NFT.");
      }

      setMessage("NFT submitted successfully.");

      setContractAddress("");
      setTokenId("");

      navigate(`/nft/${data.id}`);
    } catch (err) {
      console.error("Submit NFT error:", err);

      if (err.code === "ACTION_REJECTED") {
        setError("Transaction was rejected in MetaMask.");
      } else {
        setError(err.reason || err.message || "Failed to submit NFT.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="page-container">
      <div className="page-header">
        <div>
          <p className="eyebrow">Submit NFT</p>
          <h1>Add NFT to Marketplace</h1>
          <p>
            Submit an NFT you own so it can appear in Explore and your
            portfolio.
          </p>
        </div>
      </div>

      <form className="form-card" onSubmit={handleSubmit}>
        {!account && (
          <div className="empty-state">
            <h2>Wallet Required</h2>
            <p>Connect your wallet before submitting an NFT.</p>

            <button
              type="button"
              className="primary-btn"
              onClick={connectWallet}
            >
              Connect Wallet
            </button>
          </div>
        )}

        <label>
          NFT Contract Address
          <input
            type="text"
            placeholder="Example: 0x..."
            value={contractAddress}
            onChange={(event) => setContractAddress(event.target.value)}
          />
        </label>

        <label>
          Token ID
          <input
            type="number"
            min="0"
            placeholder="Example: 1"
            value={tokenId}
            onChange={(event) => setTokenId(event.target.value)}
          />
        </label>

        <div className="form-divider"></div>

        {error && <p style={{ color: "red" }}>{error}</p>}
        {message && <p style={{ color: "lightgreen" }}>{message}</p>}

        <button className="primary-btn" type="submit" disabled={submitting}>
          {submitting ? "Submitting..." : "Submit NFT"}
        </button>
      </form>
    </section>
  );
}

export default SubmitNFT;