import { Link } from "react-router-dom";

function Navbar() {
  return (
    <header className="navbar">
      <Link to="/" className="logo">
        NFT Marketplace
      </Link>

      <nav className="nav-links">
        <Link to="/explore">Explore</Link>
        <Link to="/submit">Submit NFT</Link>
        <Link to="/portfolio">Portfolio</Link>
      </nav>

      <button className="connect-btn">Connect Wallet</button>
    </header>
  );
}

export default Navbar;