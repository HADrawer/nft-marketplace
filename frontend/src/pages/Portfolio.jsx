import NFTCard from "../components/NFTCard";

function Portfolio() {
  return (
    <section>
      <div className="page-header">
        <div>
          <p className="eyebrow">Portfolio</p>
          <h1>My NFTs</h1>
          <p>
            After wallet connection, this page will show NFTs owned by the
            connected account.
          </p>
        </div>
      </div>

      <div className="empty-state">
        <h2>Wallet not connected</h2>
        <p>Connect your wallet to display your owned NFTs.</p>
        <button className="primary-btn">Connect Wallet</button>

        <div className="nft-grid">
          <NFTCard />
          <NFTCard />
          <NFTCard />
        </div>
      </div>
    </section>
  );
}

export default Portfolio;