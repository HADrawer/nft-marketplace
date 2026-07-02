import { createContext, useContext, useEffect, useState } from "react";
import { ethers } from "ethers";

const WalletContext = createContext();

const HARDHAT_CHAIN_ID = "0x7A69"; // 31337

export function WalletProvider({ children }) {
  const [account, setAccount] = useState("");
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);

  async function switchToHardhatNetwork() {
    if (!window.ethereum) {
      throw new Error("MetaMask is not installed.");
    }

    try {
      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: HARDHAT_CHAIN_ID }],
      });
    } catch (error) {
      if (error.code === 4902) {
        await window.ethereum.request({
          method: "wallet_addEthereumChain",
          params: [
            {
              chainId: HARDHAT_CHAIN_ID,
              chainName: "Hardhat Localhost",
              rpcUrls: ["http://127.0.0.1:8545"],
              nativeCurrency: {
                name: "Ether",
                symbol: "ETH",
                decimals: 18,
              },
            },
          ],
        });
      } else {
        throw error;
      }
    }
  }

  async function setupWallet(selectedAccount) {
    const browserProvider = new ethers.BrowserProvider(window.ethereum);
    const walletSigner = await browserProvider.getSigner();

    setAccount(selectedAccount);
    setProvider(browserProvider);
    setSigner(walletSigner);

    return walletSigner;
  }

  async function connectWallet() {
    if (!window.ethereum) {
      alert("Please install MetaMask first.");
      return null;
    }

    try {
      await switchToHardhatNetwork();

      const accounts = await window.ethereum.request({
        method: "eth_requestAccounts",
      });

      if (accounts.length === 0) {
        return null;
      }

      localStorage.setItem("walletConnected", "true");

      return await setupWallet(accounts[0]);
    } catch (error) {
      console.error(error);
      return null;
    }
  }

  async function disconnectWallet() {
    setAccount("");
    setProvider(null);
    setSigner(null);
    localStorage.removeItem("walletConnected");

    // This tries to remove the site permission from MetaMask.
    // If MetaMask or the wallet does not support it, we still disconnect locally.
    try {
      await window.ethereum.request({
        method: "wallet_revokePermissions",
        params: [{ eth_accounts: {} }],
      });
    } catch (error) {
      console.log("Wallet permission revoke not supported or rejected.");
    }
  }

  useEffect(() => {
    async function autoReconnectWallet() {
      if (!window.ethereum) return;

      const wasConnected = localStorage.getItem("walletConnected");

      if (wasConnected !== "true") {
        return;
      }

      try {
        await switchToHardhatNetwork();

        const accounts = await window.ethereum.request({
          method: "eth_accounts",
        });

        if (accounts.length > 0) {
          await setupWallet(accounts[0]);
        } else {
          disconnectWallet();
        }
      } catch (error) {
        console.error(error);
        disconnectWallet();
      }
    }

    autoReconnectWallet();
  }, []);

  useEffect(() => {
    if (!window.ethereum) return;

    function handleAccountsChanged(accounts) {
      if (accounts.length === 0) {
        setAccount("");
        setProvider(null);
        setSigner(null);
        localStorage.removeItem("walletConnected");
        return;
      }

      setupWallet(accounts[0]);
    }

    function handleChainChanged() {
      window.location.reload();
    }

    window.ethereum.on("accountsChanged", handleAccountsChanged);
    window.ethereum.on("chainChanged", handleChainChanged);

    return () => {
      window.ethereum.removeListener("accountsChanged", handleAccountsChanged);
      window.ethereum.removeListener("chainChanged", handleChainChanged);
    };
  }, []);

  return (
    <WalletContext.Provider
      value={{
        account,
        provider,
        signer,
        connectWallet,
        disconnectWallet,
      }}
    >
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet() {
  return useContext(WalletContext);
}