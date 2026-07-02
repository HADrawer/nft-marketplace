import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import NFTCard from "../components/NFTCard";
import { useWallet } from "../context/WalletContext";

function shortenAddress(address) {
  if (!address) return "";
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

function Welcome() {
  const { account, connectWallet } = useWallet();

  const [featuredNfts, setFeaturedNfts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadFeaturedNFTs() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch("http://localhost:8080/api/nfts");

        if (!response.ok) {
          throw new Error("Failed to load featured NFTs");
        }

        const data = await response.json();

        const listedNFT = data.find((nft) => nft.listing?.active);
        const otherNFT = data.find((nft) => nft.id !== listedNFT?.id);

        if (listedNFT && otherNFT) {
          setFeaturedNfts([listedNFT, otherNFT]);
        } else if (listedNFT) {
          setFeaturedNfts([listedNFT]);
        } else {
          setFeaturedNfts(data.slice(0, 2));
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadFeaturedNFTs();
  }, []);

  return (
    <section className="page-container welcome">
      <div className="hero">
        <div className="hero-text">
          <p className="eyebrow">Thematic NFT Trading Platform</p>

          <h1>Discover, list, and trade unique digital assets.</h1>

          <p className="hero-description">
            A simple NFT marketplace connected to smart contracts. Users can
            explore NFTs, connect a wallet, list owned tokens, and buy listed
            NFTs.
          </p>

          <div className="hero-actions">
            <Link to="/explore" className="primary-btn">
              Explore NFTs
            </Link>

            <button className="secondary-btn" onClick={connectWallet}>
              {account ? shortenAddress(account) : "Connect Wallet"}
            </button>
          </div>
        </div>

        <div className="hero-panel">
          <h2>Featured NFTs</h2>

          <p>
            Featured NFTs are selected from the platform. If a listed NFT is
            available, it is shown first.
          </p>

          {loading && (
            <div className="featured-grid">
              <NFTCard />
              <NFTCard />
            </div>
          )}

          {!loading && error && <p>{error}</p>}

          {!loading && !error && featuredNfts.length === 0 && (
            <p>No NFTs are available yet.</p>
          )}

          {!loading && !error && featuredNfts.length > 0 && (
            <div className="featured-grid">
              {featuredNfts.map((nft) => (
                <NFTCard key={nft.id} nft={nft} />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default Welcome;