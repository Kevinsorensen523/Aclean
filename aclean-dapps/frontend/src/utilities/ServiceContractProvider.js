import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { NETWORK, getDeployedContract, switchWalletNetwork } from './network';
import { useNotify } from './useNotify';
import { ServiceContractContext, WALLET_STATUS } from './useServiceContract';

const NO_WALLET = { account: null, contract: null, walletError: null };

// Only checks the wallet. It never opens a MetaMask popup.
const readWallet = async () => {
	const { ethereum } = window;
	if (!ethereum) return { ...NO_WALLET, status: WALLET_STATUS.MISSING };

	try {
		const [account] = await ethereum.request({ method: 'eth_accounts' });
		if (!account) return { ...NO_WALLET, status: WALLET_STATUS.DISCONNECTED };

		const chainId = await ethereum.request({ method: 'eth_chainId' });
		if (Number(chainId) !== NETWORK.chainId) {
			return { ...NO_WALLET, account, status: WALLET_STATUS.WRONG_NETWORK };
		}

		const contract = await getDeployedContract(ethereum);
		return { ...NO_WALLET, account, contract, status: WALLET_STATUS.CONNECTED };
	} catch (error) {
		return {
			...NO_WALLET,
			status: WALLET_STATUS.ERROR,
			walletError: error.message,
		};
	}
};

const useReadContract = () => {
	const [state, setState] = useState({ readContract: null, readError: null });

	useEffect(() => {
		let isActive = true;
		getDeployedContract(NETWORK.rpcUrl)
			.then(
				(readContract) =>
					isActive && setState({ readContract, readError: null })
			)
			.catch(
				(readError) => isActive && setState({ readContract: null, readError })
			);
		return () => {
			isActive = false;
		};
	}, []);

	return state;
};

const useWallet = () => {
	const [wallet, setWallet] = useState({
		...NO_WALLET,
		status: WALLET_STATUS.CHECKING,
	});
	const latestCheck = useRef(null);

	const refresh = useCallback(async () => {
		const check = {};
		latestCheck.current = check;
		const result = await readWallet();
		// Ignore this result if a newer check has started since.
		if (latestCheck.current === check) setWallet(result);
	}, []);

	useEffect(() => {
		const { ethereum } = window;
		refresh();
		ethereum?.on?.('accountsChanged', refresh);
		ethereum?.on?.('chainChanged', refresh);
		return () => {
			latestCheck.current = null;
			ethereum?.removeListener?.('accountsChanged', refresh);
			ethereum?.removeListener?.('chainChanged', refresh);
		};
	}, [refresh]);

	return { wallet, refresh };
};

export const ServiceContractProvider = ({ children }) => {
	const { readContract, readError } = useReadContract();
	const { wallet, refresh } = useWallet();
	const [isWalletBusy, setIsWalletBusy] = useState(false);
	const notify = useNotify();

	const runWalletAction = useCallback(
		async (action, errorTitle) => {
			setIsWalletBusy(true);
			try {
				await action(window.ethereum);
				await refresh();
			} catch (error) {
				notify('error', errorTitle, error.message);
			} finally {
				setIsWalletBusy(false);
			}
		},
		[notify, refresh]
	);

	const value = useMemo(
		() => ({
			...wallet,
			readContract,
			readError,
			isWalletBusy,
			connect: () =>
				runWalletAction(
					(ethereum) => ethereum.request({ method: 'eth_requestAccounts' }),
					'Could not connect the wallet'
				),
			switchNetwork: () =>
				runWalletAction(switchWalletNetwork, 'Could not switch the network'),
		}),
		[wallet, readContract, readError, isWalletBusy, runWalletAction]
	);

	return (
		<ServiceContractContext.Provider value={value}>
			{children}
		</ServiceContractContext.Provider>
	);
};
