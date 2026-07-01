import { Link } from "react-router-dom";
import NFTCard from "../components/NFTCard";

function Explore() {
  const nfts = [];

  return (
    <section>
      <div className="page-header">
        <div>
          <p className="eyebrow">Explore</p>
          <h1>All NFTs</h1>
          <p>
            NFTs added to the platform will appear here after connecting the
            frontend to the real system.
          </p>
        </div>

        <Link to="/submit" className="primary-btn">
          Submit an NFT
        </Link>
      </div>

      {nfts.length === 0 ? (
        <div className="empty-state">
          <h2>No NFTs loaded yet</h2>
          <p>
            The interface is ready. Next, we will connect it to the smart
            contracts and the platform database.
          </p>

          <div className="nft-grid">
            <NFTCard />
            <NFTCard />
            <NFTCard />
          </div>
        </div>
      ) : (
        <div className="nft-grid">
          {nfts.map((nft) => (
            <NFTCard key={`${nft.contractAddress}-${nft.tokenId}`} nft={nft} />
          ))}
        </div>
      )}
    </section>
  );
}

export default Explore;