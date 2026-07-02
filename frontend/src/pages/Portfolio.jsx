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
      return (
        nft.owner &&
        nft.owner.toLowerCase() === account.toLowerCase()
      );
    });

    setOwnedNfts(filtered);
  }, [account, nfts]);

  if (!account) {
    return (
      <div className="page">
        <h1>My Portfolio</h1>
        <p>Connect your wallet to view your NFTs.</p>
        <button onClick={connectWallet}>Connect Wallet</button>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="page">
        <h1>My Portfolio</h1>
        <p>Loading your NFTs...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page">
        <h1>My Portfolio</h1>
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div className="page">
      <h1>My Portfolio</h1>

      <p>
        Connected wallet: {account.slice(0, 6)}...{account.slice(-4)}
      </p>

      {ownedNfts.length === 0 ? (
        <p>You do not own any NFTs yet.</p>
      ) : (
        <div className="nft-grid">
          {ownedNfts.map((nft) => (
            <NFTCard key={nft.id} nft={nft} />
          ))}
        </div>
      )}
    </div>
  );
}

export default Portfolio;