import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Welcome from "./pages/Welcome";
import Explore from "./pages/Explore";
import SubmitNFT from "./pages/SubmitNFT";
import NFTDetails from "./pages/NFTDetails";
import Portfolio from "./pages/Portfolio";

function App() {
  return (
    <div className="app">
      <Navbar />

      <main className="page-container">
        <Routes>
          <Route path="/" element={<Welcome />} />
          <Route path="/explore" element={<Explore />} />
          <Route path="/submit" element={<SubmitNFT />} />
          <Route path="/nft/:id" element={<NFTDetails />} />
          <Route path="/portfolio" element={<Portfolio />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;