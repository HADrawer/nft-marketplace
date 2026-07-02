import { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { ethers } from "ethers";
import { useWallet } from "../context/WalletContext";
import { marketplaceAbi } from "../contracts/marketplaceAbi";
import { nftAbi } from "../contracts/nftAbi";

function shortenAddress(address) {
  if (!address) return "Unknown";
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

function NFTDetails() {
  const { id } = useParams();
  const { signer, account, connectWallet } = useWallet();

  const [nft, setNft] = useState(null);
  const [loading, setLoading] = useState(true);

  const [buying, setBuying] = useState(false);
  const [canceling, setCanceling] = useState(false);
  const [listing, setListing] = useState(false);
  const [price, setPrice] = useState("");

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [transferHistory, setTransferHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [historyError, setHistoryError] = useState("");

  const loadNFT = useCallback(async () => {
    try {
      setLoading(true);

      const response = await fetch(
        `http://localhost:8080/api/nfts/${encodeURIComponent(id)}`
      );

      if (!response.ok) {
        throw new Error("Failed to load NFT details");
      }

      const data = await response.json();

      setNft(data);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [id]);
  const loadTransferHistory = useCallback(async () => {
    try {
      setHistoryLoading(true);
      setHistoryError("");

      const response = await fetch(
        `http://localhost:8080/api/nfts/${encodeURIComponent(id)}/transfers`
      );

      if (!response.ok) {
        throw new Error("Failed to load transfer history");
      }

      const data = await response.json();

      setTransferHistory(data);
    } catch (err) {
      setHistoryError(err.message);
    } finally {
      setHistoryLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadNFT();
    loadTransferHistory();
  }, [loadNFT, loadTransferHistory]);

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

  async function handleBuyNFT() {
    try {
      setError("");
      setMessage("");

      if (!nft?.listing?.active) {
        setError("This NFT is not listed for sale.");
        return;
      }

      const currentSigner = await getCurrentSigner();
      const buyerAddress = await currentSigner.getAddress();

      if (buyerAddress.toLowerCase() === nft.listing.seller.toLowerCase()) {
        setError("You cannot buy your own NFT. Switch to another MetaMask account.");
        return;
      }

      setBuying(true);

      const marketplace = new ethers.Contract(
        nft.marketplaceAddress,
        marketplaceAbi,
        currentSigner
      );

      const tx = await marketplace.buyNFT(nft.listing.listingId, {
        value: nft.listing.priceWei,
      });

      await tx.wait();
      

      setMessage("NFT purchased successfully.");
      await loadNFT();
      await loadTransferHistory();
    } catch (err) {
      console.error("Buy NFT error:", err);

      if (err.code === "ACTION_REJECTED") {
        setError("Transaction was rejected in MetaMask.");
      } else {
        setError(err.reason || err.message || "Failed to buy NFT.");
      }
    } finally {
      setBuying(false);
    }
  }

  async function handleCancelListing() {
    try {
      setError("");
      setMessage("");

      if (!nft?.listing?.active) {
        setError("This NFT is not listed for sale.");
        return;
      }

      const currentSigner = await getCurrentSigner();
      const currentAddress = await currentSigner.getAddress();

      if (currentAddress.toLowerCase() !== nft.listing.seller.toLowerCase()) {
        setError("Only the seller can cancel this listing.");
        return;
      }

      setCanceling(true);

      const marketplace = new ethers.Contract(
        nft.marketplaceAddress,
        marketplaceAbi,
        currentSigner
      );

      const tx = await marketplace.cancelListing(nft.listing.listingId);

      await tx.wait();

      const sampleNFT = new ethers.Contract(
        nft.contractAddress,
        nftAbi,
        currentSigner
      );

      const revokeTx = await sampleNFT.approve(
        ethers.ZeroAddress,
        nft.tokenId
      );

      await revokeTx.wait();

      setMessage("Listing cancelled successfully.");
      await loadNFT();
    } catch (err) {
      console.error("Cancel listing error:", err);

      if (err.code === "ACTION_REJECTED") {
        setError("Transaction was rejected in MetaMask.");
      } else {
        setError(err.reason || err.message || "Failed to cancel listing.");
      }
    } finally {
      setCanceling(false);
    }
  }

  async function handleListForSale() {
    try {
      setError("");
      setMessage("");

      if (!nft) {
        setError("NFT data is not loaded yet.");
        return;
      }

      if (!price || Number(price) <= 0) {
        setError("Please enter a valid price.");
        return;
      }

      const currentSigner = await getCurrentSigner();
      const ownerAddress = await currentSigner.getAddress();

      if (nft.owner && ownerAddress.toLowerCase() !== nft.owner.toLowerCase()) {
        setError("Only the owner can list this NFT for sale.");
        return;
      }

      setListing(true);

      const sampleNFT = new ethers.Contract(
        nft.contractAddress,
        nftAbi,
        currentSigner
      );

      const marketplace = new ethers.Contract(
        nft.marketplaceAddress,
        marketplaceAbi,
        currentSigner
      );

      const approvedAddress = await sampleNFT.getApproved(nft.tokenId);

      if (
        approvedAddress.toLowerCase() !== nft.marketplaceAddress.toLowerCase()
      ) {
        const approveTx = await sampleNFT.approve(
          nft.marketplaceAddress,
          nft.tokenId
        );

        await approveTx.wait();
      }

      const priceWei = ethers.parseEther(price);

      const listTx = await marketplace.listNFT(
        nft.contractAddress,
        nft.tokenId,
        priceWei
      );

      await listTx.wait();

      setMessage(`${nft.name} listed successfully for ${price} ETH.`);
      setPrice("");

      await loadNFT();
    } catch (err) {
      console.error("List NFT error:", err);

      if (err.code === "ACTION_REJECTED") {
        setError("Transaction was rejected in MetaMask.");
      } else {
        setError(err.reason || err.message || "Failed to list NFT.");
      }
    } finally {
      setListing(false);
    }
  }

  if (loading) {
    return (
      <section className="page-container">
        <div className="empty-state">
          <h2>Loading NFT details...</h2>
          <p>Please wait while the NFT data is being loaded.</p>
        </div>
      </section>
    );
  }

  if (error && !nft) {
    return (
      <section className="page-container">
        <div className="empty-state">
          <h2>Could not load NFT</h2>
          <p>{error}</p>
        </div>
      </section>
    );
  }

  if (!nft) {
    return (
      <section className="page-container">
        <div className="empty-state">
          <h2>NFT not found</h2>
          <p>This NFT does not exist in the platform database.</p>
        </div>
      </section>
    );
  }

  const isListed = nft.listing?.active;

  const isOwner =
    account &&
    nft.owner &&
    account.toLowerCase() === nft.owner.toLowerCase();

  const isSeller =
    account &&
    nft.listing?.seller &&
    account.toLowerCase() === nft.listing.seller.toLowerCase();

  return (
    <section className="page-container">
      <div className="details-layout">
        {nft.image ? (
          <img src={nft.image} alt={nft.name} className="details-image" />
        ) : (
          <div className="details-image-placeholder">No Image</div>
        )}

        <div className="details-content">
          <p className="eyebrow">NFT Details</p>

          <h1>{nft.name}</h1>

          <p className="details-description">{nft.description}</p>

          <div className="details-list">
            <p>
              <strong>Token ID:</strong> {nft.tokenId}
            </p>

            <p>
              <strong>Contract:</strong> {shortenAddress(nft.contractAddress)}
            </p>

            <p>
              <strong>Marketplace:</strong>{" "}
              {shortenAddress(nft.marketplaceAddress)}
            </p>

            <p>
              <strong>Owner:</strong> {shortenAddress(nft.owner)}
            </p>

            <p>
              <strong>Token URI:</strong> {nft.tokenURI}
            </p>

            <p>
              <strong>Status:</strong>{" "}
              {isListed
                ? `Listed for ${nft.listing.priceEth} ETH`
                : "Not listed"}
            </p>
          </div>

          {error && <p style={{ color: "red" }}>{error}</p>}
          {message && <p style={{ color: "lightgreen" }}>{message}</p>}

          <div className="details-actions">
            {!account && (
              <button className="primary-btn" onClick={connectWallet}>
                Connect Wallet
              </button>
            )}

            {account && isListed && !isSeller && (
              <button
                className="primary-btn"
                onClick={handleBuyNFT}
                disabled={buying}
              >
                {buying ? "Buying..." : `Buy for ${nft.listing.priceEth} ETH`}
              </button>
            )}

            {account && isListed && isSeller && (
              <button
                className="secondary-btn"
                onClick={handleCancelListing}
                disabled={canceling}
              >
                {canceling ? "Canceling..." : "Cancel Listing"}
              </button>
            )}

            {account && !isListed && !isOwner && (
              <button className="secondary-btn" disabled>
                Not for Sale
              </button>
            )}
          </div>

          {account && isOwner && !isListed && (
            <div className="transfer-box">
              <h2>List for Sale</h2>
              <p>Set a price and list this NFT on the marketplace.</p>

              <label>
                Price in ETH
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="Example: 1.5"
                  value={price}
                  onChange={(event) => setPrice(event.target.value)}
                />
              </label>

              <div className="details-actions">
                <button
                  className="primary-btn"
                  onClick={handleListForSale}
                  disabled={listing}
                >
                  {listing ? "Listing..." : "List for Sale"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="transfer-box">
        <h2>Transfer History</h2>

        {historyLoading && <p>Loading transfer history...</p>}

        {historyError && <p style={{ color: "red" }}>{historyError}</p>}

        {!historyLoading && !historyError && transferHistory.length === 0 && (
          <p>No transfers found for this NFT.</p>
        )}

        {!historyLoading && transferHistory.length > 0 && (
          <div className="details-list">
            {transferHistory.map((transfer) => {
              const isMint =
                transfer.from.toLowerCase() === ethers.ZeroAddress.toLowerCase();

              return (
                <div key={transfer.transactionHash + transfer.blockNumber}>
                  <p>
                    <strong>Type:</strong> {isMint ? "Mint" : "Transfer"}
                  </p>

                  <p>
                    <strong>From:</strong>{" "}
                    {isMint ? "Zero Address" : shortenAddress(transfer.from)}
                  </p>

                  <p>
                    <strong>To:</strong> {shortenAddress(transfer.to)}
                  </p>

                  <p>
                    <strong>Block:</strong> {transfer.blockNumber}
                  </p>

                  <p>
                    <strong>Tx:</strong> {shortenAddress(transfer.transactionHash)}
                  </p>

                  {transfer.timestamp && (
                    <p>
                      <strong>Date:</strong>{" "}
                      {new Date(transfer.timestamp).toLocaleString()}
                    </p>
                  )}

                  <div className="form-divider"></div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

export default NFTDetails;