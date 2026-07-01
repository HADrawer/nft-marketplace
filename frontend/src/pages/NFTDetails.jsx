import { useParams } from "react-router-dom";

function NFTDetails() {
  const { id } = useParams();

  return (
    <section>
      <div className="details-layout">
        <div className="details-image-placeholder">
          NFT Image
        </div>

        <div className="details-content">
          <p className="eyebrow">NFT Details</p>
          <h1>NFT #{id}</h1>

          <div className="details-list">
            <p>
              <strong>Name:</strong> Will load from token metadata
            </p>
            <p>
              <strong>Token ID:</strong> {id}
            </p>
            <p>
              <strong>Owner:</strong> Will load from smart contract
            </p>
            <p>
              <strong>Description:</strong> Will load from token URI metadata
            </p>
          </div>

          <div className="details-actions">
            <button className="primary-btn">Buy NFT</button>
            <button className="secondary-btn">List for Sale</button>
          </div>
        </div>
      </div>

      <div className="transfer-box">
        <h2>Transfer History</h2>
        <p>Transfers will appear here after connecting blockchain data.</p>
      </div>
    </section>
  );
}

export default NFTDetails;