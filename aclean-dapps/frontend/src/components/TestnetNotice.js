import { Text } from '@chakra-ui/react';
import { NETWORK } from '../utilities/network';

export const TestnetNotice = () => (
	<Text
		role="note"
		fontSize={'xs'}
		paddingY={1}
		textAlign={'center'}>
		Demo on the {NETWORK.name} test network with sample listings. No real money is used.
	</Text>
);
