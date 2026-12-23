import {
	Box,
	Button,
	Flex,
	Heading,
	Image,
	SimpleGrid,
	Text,
} from '@chakra-ui/react';
import { Link } from 'react-router-dom';
import { EmptyCard } from '../components/EmptyCard';
import { LoadState } from '../components/LoadState';
import { PageLayout } from '../components/PageLayout';
import { ServiceGrid, ServiceListCard } from '../components/ServiceListCard';
import { WalletPrompt } from '../components/WalletPrompt';
import { toService } from '../utilities/contractData';
import { useContractData } from '../utilities/useContractData';
import {
	WALLET_STATUS,
	useServiceContract,
} from '../utilities/useServiceContract';

const STEPS = [
	{
		title: 'You order and pay',
		text: 'The smart contract holds your payment. The provider cannot touch it yet.',
	},
	{
		title: 'The provider does the work',
		text: 'Agree on a time by phone or email, using your order number.',
	},
	{
		title: 'You confirm, they get paid',
		text: 'If a started job is not finished within 14 days, you can take a full refund.',
	},
];

const loadServices = async (contract) =>
	(await contract.methods.getAllServices().call()).map(toService);

const Hero = () => (
	<Flex
		alignItems={'center'}
		justifyContent={'space-between'}
		gap={12}>
		<Box maxWidth={'2xl'}>
			<Heading
				as={'h1'}
				fontSize={{ base: '4xl', md: '6xl' }}
				lineHeight={1.1}>
				Your air conditioner is our priority
			</Heading>
			<Text
				marginTop={5}
				fontSize={'lg'}
				color={'whiteAlpha.900'}>
				Book AC cleaning, repair, refills and installation. The provider is paid
				only after you confirm the work is done.
			</Text>
			<Flex
				marginTop={8}
				gap={3}
				flexWrap={'wrap'}>
				<Button
					as={'a'}
					href="#services"
					variant={'primary'}>
					Browse services
				</Button>
				<Button
					as={Link}
					to="/new-service"
					variant={'secondary'}>
					Offer a service
				</Button>
			</Flex>
		</Box>
		<Image
			src="/images/hero.svg"
			alt=""
			width={'420px'}
			display={{ base: 'none', lg: 'block' }}
		/>
	</Flex>
);

const HowItWorks = () => (
	<Box
		as="section"
		marginTop={16}>
		<Heading
			as={'h2'}
			size={'lg'}
			marginBottom={6}>
			How your payment is protected
		</Heading>
		<SimpleGrid
			as="ol"
			listStyleType={'none'}
			columns={{ base: 1, md: 3 }}
			spacing={8}>
			{STEPS.map(({ title, text }, index) => (
				<Box
					as="li"
					key={title}
					borderTop={'2px solid'}
					borderColor={'aclean.600'}
					paddingTop={4}>
					<Text fontWeight={600}>
						{index + 1}. {title}
					</Text>
					<Text
						marginTop={2}
						color={'whiteAlpha.800'}>
						{text}
					</Text>
				</Box>
			))}
		</SimpleGrid>
	</Box>
);

export const Home = () => {
	const { status } = useServiceContract();
	const { data: services, error } = useContractData(loadServices);

	return (
		<PageLayout>
			<Hero />

			<Box
				as="section"
				id="services"
				marginTop={16}>
				<Heading
					as={'h2'}
					size={'lg'}
					marginBottom={6}>
					Available services
				</Heading>
				{!services && <LoadState error={error} />}
				{services?.length === 0 && (
					<EmptyCard>
						No services to display yet. Be the first to offer one.
					</EmptyCard>
				)}
				<ServiceGrid>
					{services?.map((service) => (
						<ServiceListCard
							key={service.id}
							service={service}
							detailPath={`/detail-service/${service.id}`}>
							<Button
								as={Link}
								to={`/order-service/${service.id}`}
								size={'sm'}
								variant={'primary'}
								aria-label={`Order ${service.name}`}>
								Order
							</Button>
						</ServiceListCard>
					))}
				</ServiceGrid>
			</Box>

			{status === WALLET_STATUS.MISSING && (
				<Box marginTop={8}>
					<WalletPrompt purpose="order or offer a service" />
				</Box>
			)}

			<HowItWorks />
		</PageLayout>
	);
};
