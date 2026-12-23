import { createContext, useContext } from 'react';

export const WALLET_STATUS = {
	CHECKING: 'checking',
	MISSING: 'missing',
	DISCONNECTED: 'disconnected',
	WRONG_NETWORK: 'wrongNetwork',
	ERROR: 'error',
	CONNECTED: 'connected',
};

export const ServiceContractContext = createContext(null);

// `readContract` works without a wallet. `contract` sends transactions and is
// only set while the wallet status is CONNECTED.
export const useServiceContract = () => useContext(ServiceContractContext);
