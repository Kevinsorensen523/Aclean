# Aclean Decentralize Application Repository

Aclean Dapps Github Repository along with Documentation for running the Application Locally.

## Live Demo

- Website: https://aclean.43.153.70.242.sslip.io
- Network: Sepolia testnet (chain ID 11155111). No real money is used.
- Contract: [`0xE03b9cc20190e55F6B9F3C8D0188628B385ad751`](https://sepolia.etherscan.io/address/0xE03b9cc20190e55F6B9F3C8D0188628B385ad751)

You can browse without a wallet. To place an order, install MetaMask and get free test ETH from a [Sepolia faucet](https://sepolia-faucet.pk910.de/).

## Team Member Group 02

- Kevin Sorensen (00000062002) - [@Kevinsorensen523](https://github.com/Kevinsorensen523)
- Adhitya Bagus Wicaksono (00000048211) - [@adhityabaguswicaksono](https://github.com/adhityabaguswicaksono)

## Tech Stacks ⚙️

- React JS (FrontEnd State Management)
- Chakra UI (FrontEnd Component)
- Solidity (Smart Contract Development)
- Truffle (Blockchain Framework)
- Ganache (Testing Network)
- Github (Version control)
- Discord, Line (Communication Tools)

## Project Folder Structure 📁

- aclean-dapps/
  - backend/
    - JSON CORS Testing
  - blockchain/
    - contracts/
      - Smart Contract (Solidity)
    - migrations/
      - Deploy Contract
    - test/
      - Smart Contract Tests
  - frontend/
    - build/
      - Build Info
    - public/
      - Font etc..
    - src/
      - components
      - contracts (compiled Contract, written here by Truffle)
      - pages
      - theme
      - utilities
- doc/
  - Project Report & Documentation
- LICENSE
- README.md

## IDE Recommendation

- [Visual Studio Code](https://code.visualstudio.com/download)
  - [How to install](https://code.visualstudio.com/docs)

## Testing Network

- [Ganache](https://archive.trufflesuite.com/ganache/)
  - [Ganache Docs](https://archive.trufflesuite.com/docs/ganache/)

## Crypto Wallet Recommendation

- [Metamask](https://metamask.io/download/)
  - [Metamask Docs](https://docs.metamask.io/)

## Version

- pragma solidity >=0.8.19

## Setup

The following steps may help you to host this project locally.

1. Clone the project
   ```bash
   git clone git@github.com:kevinsorensen523/Aclean.git
   ```
2. Get into frontend Directory and Install all dependency and package
   ```bash
   cd aclean-dapps/frontend
   npm install
   ```
3. Install Ganache (Documentation Above) and Create an Workspace Exaple "ACLEAN-DAPPS", make sure the RPC Server is located at HTTP://127.0.0.1:7545

4. Install and Create Metamask Crypto Wallet (Documentation Above)

5. Add Network Manually on Metamask with this configuration

   - Network name : Ganache
   - New RPC URL : http://127.0.0.1:7545/
   - Chain ID : 1337
   - Currency Symbol : ETH

6. Install Solc With npm
   ```bash
   npm install -g solc
   solcjs --version
   ```
7. Install Truffle With npm

   ```bash
   npm install -g truffle
   ```

8. Compile and deploy the contract. Truffle writes the compiled contract and its address straight into `frontend/src/contracts`, so there is nothing to copy. Repeat this step whenever the contract changes or you create a new Ganache workspace.

   ```bash
    cd aclean-dapps/blockchain
    truffle migrate --reset --network development
   ```

9. Host project by running
   ```bash
   cd aclean-dapps/frontend
   npm start
   ```

## Running the Tests

- Smart contract (Ganache must be running on port 7545)
  ```bash
  cd aclean-dapps/blockchain
  truffle test
  ```
- Frontend
  ```bash
  cd aclean-dapps/frontend
  npm test
  ```

## How Payments Work

1. The customer pays the exact price in ETH when ordering. The contract holds the payment.
2. The provider starts the order.
3. The customer confirms the work is done, and the contract pays the provider.

The customer can cancel for a full refund until the provider starts the order. If a started order is not confirmed within 14 days, the customer can take a full refund. The provider can cancel and refund at any time before completion.

Everything stored in the contract is public, including the contact details of providers. Customers' contact details are not collected; the customer contacts the provider with the order number.

## Miscellaneous Information

- You can browse services without a wallet. We recommend installing MetaMask, because you need it to order or offer a service
- Services are read through the network in `frontend/.env.example` (Ganache by default), so Ganache must be running for `npm start`. `npm run build` uses the Sepolia testnet from `frontend/.env.production`. To use another network, copy that file to `.env.local` and change the values
- Don't use currency other than ETH and don't use real ETH

### Work Organization

- **Kevin Sorensen**
  - Programmed the smart contract and flow control.
  - Connect blockchain to front end.
  - Testing with Ganache Testing Network.
- **Adhitya Bagus Wicaksono**
  - Designed the webpage UIs.
  - Implemented and programmed webpage functionality.

### Detail

- `README.md` is important; primarily to tell how to use your project. Keep it simple and straightforward.

## Making Changes

### For a new feature:

- On `main` branch
- Create a branch `feature/your-new-feature-name`
- Add your changes
- Send a pull request to the `main` branch

### For a Bugfix:

- On `main` branch
- Create a branch `hotfix/your-hotfix-name`
- Add your changes
- Send a pull request to the `main` branch

## Releasing / Deployment

1. Before merging development to production, append new CHANGELOG to explain what changes is being made
   1. Commit the changes with message `Update CHANGELOG Aclean-dapps to x.x.x`
2. After merged to master, change the commit message to
   1. If releasing Aclean-dapps `Release Aclean-dapps x.x.x`
3. Create Release note and tag in gitlab for every release to production
   1. For Aclean-dapps name the release title and tag with `vx.x.x`

## Changes Log 📜

### Unreleased

- Redesign the pages, fix the layout on phones, and use English everywhere
- Run the public demo on the Sepolia testnet, with a notice that no real money is used
- Fix payments: exact price check, prices in wei, payout to the original provider
- Add order cancellation with refund, including a 14-day limit for started orders
- Use permanent service and order IDs
- Prices are in ETH only, and decimals such as 0.01 are allowed
- Allow browsing without a wallet, and recommend MetaMask when one is needed
- Add smart contract and frontend tests

### Version 1.0.0

🌟 Main Changes:

- Initial Commit
- Add Home Page
- Add Transaction History
- Add My Service
- Add About Us
- Add Order Service, Create New Service and Delete Service
