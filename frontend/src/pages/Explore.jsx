import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import NFTCard from "../components/NFTCard";

function Explore() {
  const [nfts, setNfts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadNFTs() {
      try {
        const response = await fetch("http://localhost:8080/api/nfts");

        if (!response.ok) {
          throw new Error("Failed to load NFTs");
        }

        const data = await response.json();
        setNfts(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadNFTs();
  }, []);

  return (
    <section>
      <div className="page-header">
        <div>
          <p className="eyebrow">Explore</p>
          <h1>All NFTs</h1>
          <p>Browse NFTs submitted to the marketplace.</p>
        </div>

        <Link to="/submit" className="primary-btn">
          Submit an NFT
        </Link>
      </div>

      {loading && (
        <div className="nft-grid">
          <NFTCard />
          <NFTCard />
          <NFTCard />
        </div>
      )}

      {!loading && error && (
        <div className="empty-state">
          <h2>Could not load NFTs</h2>
          <p>{error}</p>
        </div>
      )}

      {!loading && !error && nfts.length === 0 && (
        <div className="empty-state">
          <h2>No NFTs found</h2>
          <p>No NFTs have been submitted to the platform yet.</p>
        </div>
      )}

      {!loading && !error && nfts.length > 0 && (
        <div className="nft-grid">
          {nfts.map((nft) => (
            <NFTCard key={nft.id} nft={nft} />
          ))}
        </div>
      )}
    </section>
  );
}

export default Explore;