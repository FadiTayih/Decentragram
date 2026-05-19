import React, { Component } from "react";
import Web3 from "web3";
import "./App.css";
import Decentragram from "../abis/Decentragram.json";
import Navbar from "./Navbar";
import Main from "./Main";

class App extends Component {
  constructor(props) {
    super(props);
    this.state = {
      account: "",
      decentragram: null,
      images: [],
      loading: true,
      file: null,
    };
    // Pinata API credentials – replace with your own
    this.PINATA_API_KEY = "0f8ca4e7c221f93d2ab7";
    this.PINATA_SECRET_API_KEY =
      "8a7e2775b0e2da54e62acf21135c0f8a86a2188cde7be69abb0c65f92efcd42a";
  }

  async componentDidMount() {
    await this.loadWeb3();
    await this.loadBlockchainData();
    if (window.ethereum) {
      window.ethereum.on("accountsChanged", () => window.location.reload());
    }
  }

  async loadWeb3() {
    if (window.ethereum) {
      window.web3 = new Web3(window.ethereum);
      try {
        await window.ethereum.request({ method: "eth_requestAccounts" });
      } catch (error) {
        console.error("User denied account access");
      }
    } else if (window.web3) {
      window.web3 = new Web3(window.web3.currentProvider);
    } else {
      window.alert("Please install MetaMask to use this dApp!");
    }
  }

  async loadBlockchainData() {
    console.log("loadBlockchainData started");
    const web3 = window.web3;
    try {
      const accounts = await web3.eth.getAccounts();
      this.setState({ account: accounts[0] });
      console.log("Accounts loaded:", accounts[0]);

      const networkId = await web3.eth.net.getId();
      console.log("Network ID:", networkId);
      const networkData = Decentragram.networks[networkId];
      if (!networkData) {
        window.alert("Decentragram contract not deployed on this network");
        this.setState({ loading: false });
        return;
      }

      const decentragram = new web3.eth.Contract(
        Decentragram.abi,
        networkData.address,
      );
      this.setState({ decentragram });
      console.log("Contract instance created");

      const rawImageCount = await decentragram.methods.imageCount().call();
      const imageCount = Number(rawImageCount.toString());
      console.log("Image count:", imageCount);

      const images = [];
      for (let i = 1; i <= imageCount; i++) {
        console.log(`Fetching image #${i}`);
        const image = await decentragram.methods.images(i).call();
        images.push({
          id: Number(image.id.toString()),
          hash: image.hash,
          description: image.description,
          tipAmount: image.tipAmount.toString(),
          author: image.author,
        });
      }

      images.sort((a, b) => b.tipAmount - a.tipAmount);
      console.log("Images loaded:", images.length);
      this.setState({ images, loading: false });
    } catch (error) {
      console.error("loadBlockchainData error:", error);
      this.setState({ loading: false });
    }
  }

  captureFile = (event) => {
    event.preventDefault();
    const file = event.target.files[0];
    if (file) {
      console.log("File captured:", file.name);
    }
    this.setState({ file });
  };

  uploadImage = async (description) => {
    const { file, decentragram, account } = this.state;
    if (!file) {
      alert("Please select an image first");
      return;
    }
    if (!description.trim()) {
      alert("Please write a description");
      return;
    }

    this.setState({ loading: true });
    // Safety timeout: force loading off after 15 seconds
    const safetyTimer = setTimeout(() => {
      console.warn("Safety timeout triggered – forcing loading off");
      this.setState({ loading: false });
    }, 15000);

    try {
      const formData = new FormData();
      formData.append("file", file);

      console.log("Uploading to Pinata...");
      const res = await fetch(
        "https://api.pinata.cloud/pinning/pinFileToIPFS",
        {
          method: "POST",
          headers: {
            pinata_api_key: process.env.REACT_APP_PINATA_API_KEY,
            pinata_secret_api_key: process.env.REACT_APP_PINATA_SECRET_API_KEY,
          },
          body: formData,
        },
      );

      console.log("Pinata response status:", res.status);
      const data = await res.json();
      console.log("Pinata response data:", data);

      if (!res.ok) {
        throw new Error(data.error || "Pinata upload failed");
      }

      const ipfsHash = data.IpfsHash;
      console.log("IPFS Hash:", ipfsHash);

      console.log("Sending transaction to contract...");
      await decentragram.methods
        .uploadImage(ipfsHash, description)
        .send({ from: account })
        .on("transactionHash", (hash) => {
          console.log("Transaction hash:", hash);
        });

      console.log("Transaction mined, reloading data...");
      this.setState({ file: null });
      await this.loadBlockchainData();
    } catch (error) {
      console.error("Upload error:", error);
      alert("Upload failed. Check console for details.");
      this.setState({ loading: false });
    } finally {
      clearTimeout(safetyTimer);
    }
  };

  tipImageOwner = async (id, tipAmount) => {
    const { decentragram, account } = this.state;
    if (!tipAmount || tipAmount <= 0) {
      alert("Please enter a valid tip amount");
      return;
    }
    this.setState({ loading: true });
    const safetyTimer = setTimeout(() => {
      this.setState({ loading: false });
    }, 15000);
    try {
      const weiValue = window.web3.utils.toWei(tipAmount.toString(), "ether");
      await decentragram.methods
        .tipImageOwner(id)
        .send({ from: account, value: weiValue })
        .on("transactionHash", () => {});

      await this.loadBlockchainData();
    } catch (error) {
      console.error("Tip error:", error);
      alert("Tip failed. Check console for details.");
      this.setState({ loading: false });
    } finally {
      clearTimeout(safetyTimer);
    }
  };

  render() {
    return (
      <div>
        <Navbar account={this.state.account} />
        {this.state.loading ? (
          <div id="loader" className="text-center mt-5">
            <div className="spinner-border text-primary" role="status">
              <span className="sr-only">Loading...</span>
            </div>
            <p className="mt-2">Connecting to blockchain…</p>
          </div>
        ) : (
          <Main
            images={this.state.images}
            captureFile={this.captureFile}
            uploadImage={this.uploadImage}
            tipImageOwner={this.tipImageOwner}
          />
        )}
      </div>
    );
  }
}

export default App;
