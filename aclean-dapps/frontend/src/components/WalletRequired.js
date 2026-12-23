import { LoadState } from './LoadState';
import { WalletPrompt } from './WalletPrompt';
import {
	WALLET_STATUS,
	useServiceContract,
} from '../utilities/useServiceContract';

// Shows its children only when the wallet is ready to use.
export const WalletRequired = ({ purpose, children }) => {
	const { status } = useServiceContract();
	if (status === WALLET_STATUS.CONNECTED) return children;
	if (status === WALLET_STATUS.CHECKING) return <LoadState />;
	return <WalletPrompt purpose={purpose} />;
};
