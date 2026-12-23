import {
	Box,
	Heading,
	Flex,
	Spacer,
	Center,
	Container,
	Tag,
	Link as ChakraLink,
} from '@chakra-ui/react';
import {
	NavLink as RouterLink,
} from 'react-router-dom';
import { TestnetNotice } from './TestnetNotice';
import { WalletButton } from './WalletButton';
import {
	WALLET_STATUS,
	useServiceContract,
} from '../utilities/useServiceContract';

export const NavigationBar = () => {
	const { account, status } = useServiceContract();

	return (
		<Box
			bg="aclean.700"
			maxWidth={'100dvw'}
			pb={2}
			color="white"
			roundedBottom={'lg'}>
			<TestnetNotice />
			<Box
				bg="aclean.600"
				w="100%"
				pb={2}
				color="white"
				roundedBottom={'lg'}>
				<Box
					bg="aclean.500"
					w="100%"
					paddingY={4}
					color="white"
					roundedBottom={'lg'}>
					<Container maxW={'container.xl'}>
						<Flex>
							<Center>
								<ChakraLink
									as={RouterLink}
									to="/"
									_activeLink={{ fontWeight: 900 }}
									_hover={{ textDecoration: 'none' }}>
									<Heading
										as="h1"
										size="3xl"
										noOfLines={1}
										fontStyle={'italic'}>
										AClean
									</Heading>
								</ChakraLink>
							</Center>
							<Spacer />
							<Center
								gap={3}
								fontSize={'sm'}>
								<ChakraLink
									as={RouterLink}
									to="/transaction-history"
									_activeLink={{ fontWeight: 900 }}
									_hover={{ textDecoration: 'none' }}>
									Transaction History
								</ChakraLink>
								<ChakraLink
									as={RouterLink}
									to="/my-service"
									_activeLink={{ fontWeight: 900 }}
									_hover={{ textDecoration: 'none' }}>
									My Service
								</ChakraLink>
								<ChakraLink
									as={RouterLink}
									to="/about-us"
									_activeLink={{ fontWeight: 900 }}
									_hover={{ textDecoration: 'none' }}>
									About Us
								</ChakraLink>
							</Center>
							<Spacer />
							<Center>
								{status === WALLET_STATUS.CONNECTED ? (
									<Tag
										size={'lg'}
										bgColor={'white'}
										textColor={'aclean.500'}>
										{`Connected: ${account.slice(0, 6)}...${account.slice(-4)}`}
									</Tag>
								) : (
									<WalletButton
										size={'sm'}
										fontWeight={'500'}
										bgColor={'white'}
										textColor={'aclean.500'}
									/>
								)}
							</Center>
						</Flex>
					</Container>
				</Box>
			</Box>
		</Box>
	);
};
