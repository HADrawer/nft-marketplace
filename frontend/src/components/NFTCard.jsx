import { Link } from "react-router-dom";

function NFTCard({ nft }) {
  if (!nft) {
    return (
      <div className="nft-card skeleton-card">
        <div className="skeleton-image"></div>
        <div className="skeleton-line"></div>
        <div className="skeleton-line short"></div>
      </div>
    );
  }

  return (
    <Link to={`/nft/${nft.id}`} className="nft-card">
      {nft.image ? (
        <img src={nft.image} alt={nft.name} className="nft-image" />
      ) : (
        <div className="nft-image-placeholder">No Image</div>
      )}

      <div className="nft-info">
        <h3>{nft.name}</h3>
        <p>Token ID: {nft.tokenId}</p>

        {nft.listing?.active ? (
          <p className="price-text">{nft.listing.priceEth} ETH</p>
        ) : (
          <p className="not-listed">Not listed</p>
        )}
      </div>
    </Link>
  );
}

export default NFTCard;