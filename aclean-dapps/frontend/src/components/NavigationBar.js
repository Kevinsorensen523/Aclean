import { Box, Container, Flex, Tag } from '@chakra-ui/react';
import { NavLinks } from './NavLinks';
import { TestnetNotice } from './TestnetNotice';
import { WalletButton } from './WalletButton';
import { Wordmark } from './Wordmark';
import { shortenAddress } from '../utilities/contractData';
import {
	WALLET_STATUS,
	useServiceContract,
} from '../utilities/useServiceContract';

export const NavigationBar = () => {
	const { account, status } = useServiceContract();

	return (
		<Box as="header">
			<TestnetNotice />
			<Box
				bg="aclean.700"
				borderBottom={'6px solid'}
				borderColor={'aclean.600'}>
				<Container maxW={'container.xl'}>
					<Flex
						paddingY={4}
						columnGap={8}
						rowGap={3}
						alignItems={'center'}
						justifyContent={'space-between'}
						flexWrap={'wrap'}>
						<Wordmark />
						<Flex
							as="nav"
							aria-label="Main"
							order={{ base: 3, md: 2 }}
							width={{ base: 'full', md: 'auto' }}
							gap={{ base: 4, md: 7 }}
							fontSize={'sm'}>
							<NavLinks />
						</Flex>
						<Box order={{ base: 2, md: 3 }}>
							{status === WALLET_STATUS.CONNECTED ? (
								<Tag
									size={'lg'}
									bg={'aclean.800'}
									color={'white'}
									aria-label={`Connected wallet ${account}`}>
									{shortenAddress(account)}
								</Tag>
							) : (
								<WalletButton size={'sm'} />
							)}
						</Box>
					</Flex>
				</Container>
			</Box>
		</Box>
	);
};
