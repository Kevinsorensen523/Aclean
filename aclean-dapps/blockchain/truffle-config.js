module.exports = {
  // The frontend imports the compiled contract, so write it straight there.
  contracts_build_directory: "../frontend/src/contracts",

  networks: {
    development: {
      host: "127.0.0.1", // Localhost
      port: 7545, // Standard Ganache port
      network_id: "*", // Match any network ID
    },
  },
  compilers: {
    solc: {
      version: "0.8.19", // Ensure compatibility with your contract's pragma
      // Testnet deployment is charged per byte, and this makes the contract about 40% smaller.
      settings: {
        evmVersion: "paris",
        optimizer: { enabled: true, runs: 200 },
      },
    },
  },
};
