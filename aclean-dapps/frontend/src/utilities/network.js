import Web3 from 'web3';
import ServiceContract from '../contracts/ServiceContract.json';

// Defaults match the Ganache setup in the README. Override them in .env.local.
export const NETWORK = {
	name: process.env.REACT_APP_NETWORK_NAME || 'Ganache',
	rpcUrl: process.env.REACT_APP_RPC_URL || 'http://127.0.0.1:7545',
	chainId: Number(process.env.REACT_APP_CHAIN_ID || 1337),
	explorerUrl: process.env.REACT_APP_EXPLORER_URL || null,
};

// Null when the contract is not deployed or the network has no explorer.
export const getContractUrl = () => {
	const deployment = ServiceContract.networks[NETWORK.chainId];
	return deployment && NETWORK.explorerUrl
		? `${NETWORK.explorerUrl}/address/${deployment.address}`
		: null;
};

const UNKNOWN_CHAIN_ERROR = 4902;

// `provider` is an RPC URL for reading, or window.ethereum for sending.
export const getDeployedContract = async (provider) => {
	const web3 = new Web3(provider);
	const networkId = await web3.eth.net.getId();
	const deployment = ServiceContract.networks[networkId];
	if (!deployment) {
		throw new Error(`The AClean contract is not deployed on ${NETWORK.name}.`);
	}
	return new web3.eth.Contract(ServiceContract.abi, deployment.address);
};

export const switchWalletNetwork = async (ethereum) => {
	const chainId = `0x${NETWORK.chainId.toString(16)}`;
	try {
		await ethereum.request({
			method: 'wallet_switchEthereumChain',
			params: [{ chainId }],
		});
	} catch (error) {
		const code = error.data?.originalError?.code ?? error.code;
		if (code !== UNKNOWN_CHAIN_ERROR) throw error;
		await ethereum.request({
			method: 'wallet_addEthereumChain',
			params: [
				{
					chainId,
					chainName: NETWORK.name,
					rpcUrls: [NETWORK.rpcUrl],
					nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
				},
			],
		});
	}
};
