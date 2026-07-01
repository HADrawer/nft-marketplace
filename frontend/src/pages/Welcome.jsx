import { Link } from "react-router-dom";
import NFTCard from "../components/NFTCard";

function Welcome() {
  return (
    <section className="welcome">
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
            <button className="secondary-btn">Connect Wallet</button>
          </div>
        </div>

        <div className="hero-panel">
          <h2>Featured NFTs</h2>
          <p>
            These cards will show the highest sale and an available NFT after we
            connect the real blockchain data.
          </p>

          <div className="featured-grid">
            <NFTCard />
            <NFTCard />
          </div>
        </div>
      </div>
    </section>
  );
}

export default Welcome;