import {
	Box,
	Button,
	Center,
	Divider,
	Heading,
	Link as ChakraLink,
	Stack,
	Text,
} from '@chakra-ui/react';
import { ArrowForwardIcon } from '@chakra-ui/icons';
import { Link as ReactRouterLink } from 'react-router-dom';
import { EmptyCard } from '../components/EmptyCard';
import { LoadState } from '../components/LoadState';
import { PageLayout } from '../components/PageLayout';
import { ServiceListCard } from '../components/ServiceListCard';
import { WalletPrompt } from '../components/WalletPrompt';
import { toService } from '../utilities/contractData';
import { useContractData } from '../utilities/useContractData';
import {
	WALLET_STATUS,
	useServiceContract,
} from '../utilities/useServiceContract';

const loadServices = async (contract) =>
	(await contract.methods.getAllServices().call()).map(toService);

export const Home = () => {
	const { status } = useServiceContract();
	const { data: services, error } = useContractData(loadServices);

	return (
		<PageLayout>
			<Center>
				<Heading
					as={'h1'}
					textAlign={'center'}
					lineHeight={1.5}>
					<Text fontFamily={'body'}>Your Air Conditioner</Text>
					<Text
						fontSize={'sm'}
						fontWeight={'normal'}
						fontFamily={'body'}>
						is
					</Text>
					<Text
						fontSize={'6xl'}
						lineHeight={0.75}>
						Our Priority
					</Text>
				</Heading>
			</Center>

			<Divider marginY={8} />

			{status === WALLET_STATUS.MISSING && (
				<Box marginBottom={8}>
					<WalletPrompt purpose="order or offer a service" />
				</Box>
			)}

			<Heading
				as={'h2'}
				marginBottom={4}>
				Available Services
			</Heading>
			<Stack
				direction={'column'}
				spacing={6}>
				{!services && <LoadState error={error} />}
				{services?.length === 0 && <EmptyCard>No services to display</EmptyCard>}
				{services?.map((service) => (
					<ServiceListCard
						key={service.id}
						service={service}>
						<ChakraLink
							as={ReactRouterLink}
							to={`/order-service/${service.id}`}>
							<Button
								rightIcon={<ArrowForwardIcon />}
								size={'sm'}
								textColor={'aclean.500'}
								fontWeight={500}
								backgroundColor={'white'}>
								Order Service
							</Button>
						</ChakraLink>
					</ServiceListCard>
				))}
			</Stack>
		</PageLayout>
	);
};
