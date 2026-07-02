import { useEffect, useState } from "react";
import { useWallet } from "../context/WalletContext";
import NFTCard from "../components/NFTCard";

function Portfolio() {
  const { account, connectWallet } = useWallet();

  const [nfts, setNfts] = useState([]);
  const [ownedNfts, setOwnedNfts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchNFTs() {
      try {
        setLoading(true);
        setError("");

        const res = await fetch("http://localhost:8080/api/nfts");

        if (!res.ok) {
          throw new Error("Failed to fetch NFTs");
        }

        const data = await res.json();
        setNfts(data);
      } catch (err) {
        console.error(err);
        setError("Failed to load portfolio.");
      } finally {
        setLoading(false);
      }
    }

    fetchNFTs();
  }, []);

  useEffect(() => {
    if (!account) {
      setOwnedNfts([]);
      return;
    }

    const filtered = nfts.filter((nft) => {
      return nft.owner && nft.owner.toLowerCase() === account.toLowerCase();
    });

    setOwnedNfts(filtered);
  }, [account, nfts]);

  if (!account) {
    return (
      <section className="page-container">
        <div className="empty-state">
          <h1>My Portfolio</h1>
          <p>Connect your wallet to view NFTs owned by your account.</p>

          <button className="primary-btn" onClick={connectWallet}>
            Connect Wallet
          </button>
        </div>
      </section>
    );
  }

  if (loading) {
    return (
      <section className="page-container">
        <div className="page-header">
          <div>
            <p className="eyebrow">Wallet Collection</p>
            <h1>My Portfolio</h1>
            <p>Loading your NFTs...</p>
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="page-container">
        <div className="empty-state">
          <h1>My Portfolio</h1>
          <p>{error}</p>
        </div>
      </section>
    );
  }

  return (
    <section className="page-container">
      <div className="page-header">
        <div>
          <p className="eyebrow">Wallet Collection</p>
          <h1>My Portfolio</h1>
          <p>
            Connected wallet: {account.slice(0, 6)}...{account.slice(-4)}
          </p>
        </div>
      </div>

      {ownedNfts.length === 0 ? (
        <div className="empty-state">
          <h2>No NFTs Found</h2>
          <p>You do not own any NFTs submitted to this platform yet.</p>
        </div>
      ) : (
        <div className="nft-grid">
          {ownedNfts.map((nft) => (
            <NFTCard key={nft.id} nft={nft} />
          ))}
        </div>
      )}
    </section>
  );
}

export default Portfolio;