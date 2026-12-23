import { Button } from '@chakra-ui/react';
import { ExternalLinkIcon } from '@chakra-ui/icons';
import { NETWORK } from '../utilities/network';
import {
	WALLET_STATUS,
	useServiceContract,
} from '../utilities/useServiceContract';

const INSTALL_URL = 'https://metamask.io/download/';

// The next step the user has to take, or nothing when there is none.
export const WalletButton = (props) => {
	const { status, isWalletBusy, connect, switchNetwork } = useServiceContract();

	if (status === WALLET_STATUS.MISSING) {
		return (
			<Button
				variant={'primary'}
				as={'a'}
				href={INSTALL_URL}
				target="_blank"
				rel="noopener noreferrer"
				rightIcon={<ExternalLinkIcon />}
				{...props}>
				Install MetaMask
			</Button>
		);
	}
	if (status === WALLET_STATUS.DISCONNECTED) {
		return (
			<Button
				variant={'primary'}
				isLoading={isWalletBusy}
				onClick={connect}
				{...props}>
				Connect Wallet
			</Button>
		);
	}
	if (status === WALLET_STATUS.WRONG_NETWORK) {
		return (
			<Button
				variant={'primary'}
				isLoading={isWalletBusy}
				onClick={switchNetwork}
				{...props}>
				Switch to {NETWORK.name}
			</Button>
		);
	}
	return null;
};
