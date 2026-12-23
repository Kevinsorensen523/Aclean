import { Card, CardBody, Flex, Heading, Stack, Text } from '@chakra-ui/react';
import { WalletButton } from './WalletButton';
import { NETWORK } from '../utilities/network';
import {
	WALLET_STATUS,
	useServiceContract,
} from '../utilities/useServiceContract';

const getMessage = (status, purpose, walletError) =>
	({
		[WALLET_STATUS.MISSING]: {
			title: 'We recommend installing MetaMask',
			text: `You can browse without a wallet, but you need one to ${purpose}. MetaMask is a free browser extension. Refresh this page after installing it.`,
		},
		[WALLET_STATUS.DISCONNECTED]: {
			title: 'Connect your wallet',
			text: `Connect your wallet to ${purpose}.`,
		},
		[WALLET_STATUS.WRONG_NETWORK]: {
			title: 'Your wallet is on another network',
			text: `Switch to ${NETWORK.name} to ${purpose}.`,
		},
		[WALLET_STATUS.ERROR]: {
			title: 'There is a problem with your wallet',
			text: walletError,
		},
	}[status]);

// `purpose` completes the sentence "you need a wallet to ...".
export const WalletPrompt = ({ purpose }) => {
	const { status, walletError } = useServiceContract();
	const message = getMessage(status, purpose, walletError);
	if (!message) return null;

	return (
		<Card
			role="status"
			bgGradient="linear(to-br, black, orange.600)"
			textColor={'white'}
			variant="outline">
			<CardBody>
				<Flex
					justifyContent={'space-between'}
					alignItems={'center'}
					flexWrap={'wrap'}
					gap={4}>
					<Stack
						flex={1}
						minWidth={'250px'}>
						<Heading
							as={'h2'}
							size={'md'}>
							{message.title}
						</Heading>
						<Text>{message.text}</Text>
					</Stack>
					<WalletButton colorScheme="orange" />
				</Flex>
			</CardBody>
		</Card>
	);
};
