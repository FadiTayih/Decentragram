import React, { Component } from "react";
import Identicon from "identicon.js";

class Main extends Component {
  constructor(props) {
    super(props);
    this.state = {
      description: "",
      tipAmounts: {},
    };
  }

  handleTipChange = (id, value) => {
    this.setState((prev) => ({
      tipAmounts: { ...prev.tipAmounts, [id]: value },
    }));
  };

  render() {
    const { images, captureFile, uploadImage, tipImageOwner } = this.props;

    return (
      <div className="container-fluid mt-5">
        <div className="row">
          <main className="col-lg-8 mx-auto">
            {/* Upload Section */}
            <div className="card mb-5 shadow upload-card">
              <div className="card-body">
                <h4 className="card-title">
                  <span role="img" aria-label="camera">
                    📷
                  </span>{" "}
                  Share a Memory
                </h4>
                <div className="mb-3">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={captureFile}
                    className="form-control"
                  />
                </div>
                <div className="mb-3">
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Write a caption..."
                    value={this.state.description}
                    onChange={(e) =>
                      this.setState({ description: e.target.value })
                    }
                  />
                </div>
                <button
                  className="btn btn-primary btn-block"
                  onClick={() => uploadImage(this.state.description)}
                >
                  Upload to IPFS
                </button>
              </div>
            </div>

            {/* Images Grid */}
            {images.length === 0 ? (
              <div className="text-center py-5">
                <p className="text-muted">
                  📭 No images yet. Be the first to share!
                </p>
              </div>
            ) : (
              <div className="row">
                {images.map((image) => (
                  <div key={image.id} className="col-md-6 col-lg-4 mb-4">
                    <div className="card h-100 shadow image-card">
                      <img
                        src={`https://gateway.pinata.cloud/ipfs/${image.hash}`}
                        className="card-img-top"
                        alt={image.description}
                        style={{ height: "220px", objectFit: "cover" }}
                        onError={(e) =>
                          (e.target.src = "https://via.placeholder.com/300")
                        }
                      />
                      <div className="card-body d-flex flex-column">
                        <p
                          className="card-text flex-grow-1"
                          style={{ fontSize: "0.95rem" }}
                        >
                          {image.description}
                        </p>
                        <div className="d-flex align-items-center mb-3">
                          <img
                            className="avatar-sm mr-2"
                            src={`data:image/png;base64,${new Identicon(
                              image.author,
                              200,
                            ).toString()}`}
                            alt="author identicon"
                            style={{
                              width: "24px",
                              height: "24px",
                              borderRadius: "50%",
                              objectFit: "cover",
                            }}
                          />
                          <small className="text-muted author-line">
                            {image.author.substring(0, 6) +
                              "..." +
                              image.author.substring(38)}
                          </small>
                        </div>
                        <div className="mb-3">
                          <strong className="tip-stats">
                            {window.web3.utils.fromWei(
                              image.tipAmount.toString(),
                              "ether",
                            )}{" "}
                            ETH
                          </strong>
                          <span className="text-muted ml-1">in tips</span>
                        </div>
                        <div className="input-group input-group-sm mt-auto">
                          <input
                            type="number"
                            step="0.01"
                            min="0.01"
                            className="form-control"
                            placeholder="Tip (ETH)"
                            value={this.state.tipAmounts[image.id] || ""}
                            onChange={(e) =>
                              this.handleTipChange(image.id, e.target.value)
                            }
                          />
                          <div className="input-group-append">
                            <button
                              className="btn btn-outline-success"
                              onClick={() =>
                                tipImageOwner(
                                  image.id,
                                  this.state.tipAmounts[image.id],
                                )
                              }
                            >
                              <span role="img" aria-label="money">
                                💰
                              </span>{" "}
                              Tip
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </main>
        </div>
      </div>
    );
  }
}

export default Main;
