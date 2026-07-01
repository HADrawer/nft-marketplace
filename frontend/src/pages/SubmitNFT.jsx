function SubmitNFT() {
    return (
      <section>
        <div className="page-header">
          <div>
            <p className="eyebrow">Submit</p>
            <h1>Submit an NFT</h1>
            <p>
              Add an ERC721 contract address and token ID to make the NFT visible
              on the platform.
            </p>
          </div>
        </div>
  
        <form className="form-card">
          <label>
            NFT Contract Address
            <input type="text" placeholder="0x..." />
          </label>
  
          <label>
            Token ID
            <input type="number" placeholder="0" />
          </label>
  
          <div className="form-divider"></div>
  
          <h3>Add a range of token IDs</h3>
  
          <div className="two-column">
            <label>
              Start Token ID
              <input type="number" placeholder="0" />
            </label>
  
            <label>
              End Token ID
              <input type="number" placeholder="10" />
            </label>
          </div>
  
          <button type="button" className="primary-btn">
            Submit NFT
          </button>
        </form>
      </section>
    );
  }
  
  export default SubmitNFT;