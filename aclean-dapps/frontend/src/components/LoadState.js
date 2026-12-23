import { Flex, Spinner, Text } from '@chakra-ui/react';
import { EmptyCard } from './EmptyCard';
import { NETWORK } from '../utilities/network';

// Shown while there is no data yet, or when it could not be loaded.
export const LoadState = ({ error }) =>
	error ? (
		<EmptyCard isError>
			<Text fontWeight={600}>Could not load data from {NETWORK.name}</Text>
			<Text
				fontSize={'sm'}
				color={'whiteAlpha.800'}
				marginTop={2}>
				{error.message}
			</Text>
		</EmptyCard>
	) : (
		<Flex
			alignItems={'center'}
			gap={3}
			paddingY={10}>
			<Spinner color={'aclean.200'} />
			<Text>Loading...</Text>
		</Flex>
	);
