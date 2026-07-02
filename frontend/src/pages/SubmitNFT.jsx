import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ethers } from "ethers";
import { nftAbi } from "../contracts/nftAbi";

function SubmitNFT() {
  const navigate = useNavigate();

  const [contractAddress, setContractAddress] = useState("");
  const [tokenId, setTokenId] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function validateNFTExists() {
    const provider = new ethers.JsonRpcProvider("http://127.0.0.1:8545");

    const nftContract = new ethers.Contract(
      contractAddress,
      nftAbi,
      provider
    );

    await nftContract.ownerOf(tokenId);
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

      const numericTokenId = Number(tokenId);

      if (
        numericTokenId < 0 ||
        Number.isNaN(numericTokenId) ||
        !Number.isInteger(numericTokenId)
      ) {
        setError("Please enter a valid Token ID.");
        return;
      }

      setSubmitting(true);

      await validateNFTExists();

      const response = await fetch("http://localhost:8080/api/nfts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contractAddress,
          tokenId: numericTokenId,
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

      if (err.message?.includes("ERC721NonexistentToken")) {
        setError("This Token ID does not exist in the selected NFT contract.");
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
            Submit an existing ERC721 NFT by entering its contract address and
            token ID. It will appear in Explore after being added.
          </p>
        </div>
      </div>

      <form className="form-card" onSubmit={handleSubmit}>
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
            placeholder="Example: 2"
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