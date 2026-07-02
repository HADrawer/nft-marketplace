import { Link } from "react-router-dom";
import { useWallet } from "../context/WalletContext";

function Navbar() {
  const { account, connectWallet, disconnectWallet } = useWallet();

  return (
    <nav className="navbar">
      <Link to="/" className="logo">
        NFT Marketplace
      </Link>

      <div className="nav-links">
        <Link to="/explore">Explore</Link>
        <Link to="/submit">Submit NFT</Link>
        <Link to="/portfolio">Portfolio</Link>
      </div>

      {account ? (
        <button className="connect-btn" onClick={disconnectWallet}>
          {account.slice(0, 6)}...{account.slice(-4)} | Disconnect
        </button>
      ) : (
        <button className="connect-btn" onClick={connectWallet}>
          Connect Wallet
        </button>
      )}
    </nav>
  );
}

export default Navbar;