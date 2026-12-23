import { Heading, Text } from '@chakra-ui/react';
import { EmptyCard } from './EmptyCard';
import { NETWORK } from '../utilities/network';

// Shown while there is no data yet, or when it could not be loaded.
export const LoadState = ({ error }) =>
	error ? (
		<EmptyCard>
			Could not load data from {NETWORK.name}
			<Text
				fontSize={'sm'}
				fontWeight={'normal'}
				marginTop={2}>
				{error.message}
			</Text>
		</EmptyCard>
	) : (
		<Heading
			as={'h2'}
			size={'lg'}>
			Loading...
		</Heading>
	);
