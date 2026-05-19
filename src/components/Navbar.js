import React, { Component } from "react";
import Identicon from "identicon.js";
import logo from "../photo.png";

class Navbar extends Component {
  render() {
    const { account } = this.props;
    return (
      <nav className="navbar navbar-dark fixed-top shadow-sm">
        <div className="container">
          <a
            className="navbar-brand d-flex align-items-center"
            href="http://www.dappuniversity.com/bootcamp"
            target="_blank"
            rel="noopener noreferrer"
          >
            <img
              src={logo}
              width="34"
              height="34"
              className="d-inline-block align-top mr-2"
              alt=""
            />
            Decentragram
          </a>
          <ul className="navbar-nav ml-auto">
            <li className="nav-item d-flex align-items-center">
              {account ? (
                <>
                  <span
                    className="text-light mr-2 d-none d-sm-block"
                    style={{ fontSize: "0.9rem" }}
                  >
                    {account.substring(0, 6)}...{account.substring(38)}
                  </span>
                  <img
                    className="avatar-nav"
                    src={`data:image/png;base64,${new Identicon(
                      account,
                      200,
                    ).toString()}`}
                    alt="identicon"
                    style={{
                      width: "28px",
                      height: "28px",
                      borderRadius: "50%",
                      objectFit: "cover",
                    }}
                  />
                </>
              ) : (
                <span className="text-secondary">Not connected</span>
              )}
            </li>
          </ul>
        </div>
      </nav>
    );
  }
}

export default Navbar;
