import { useCallback, useState } from 'react';
import {
	Alert,
	AlertIcon,
	Box,
	Button,
	ButtonGroup,
	Card,
	CardBody,
	Flex,
	Heading,
	SimpleGrid,
	Stack,
	Text,
} from '@chakra-ui/react';
import { useNavigate, useParams } from 'react-router-dom';
import { DetailField } from '../components/DetailField';
import { LoadState } from '../components/LoadState';
import { PageLayout } from '../components/PageLayout';
import { ServiceImage } from '../components/ServiceImage';
import { WalletPrompt } from '../components/WalletPrompt';
import { formatEth, isSameAddress, toService } from '../utilities/contractData';
import { useContractData } from '../utilities/useContractData';
import { useNotify } from '../utilities/useNotify';
import { useServiceContract } from '../utilities/useServiceContract';

export const OrderService = () => {
	const { id } = useParams();
	const { account, contract } = useServiceContract();
	const loadService = useCallback(
		async (readContract) =>
			toService(await readContract.methods.getServiceById(id).call()),
		[id]
	);
	const { data: service, error } = useContractData(loadService);
	const [isSending, setIsSending] = useState(false);
	const navigate = useNavigate();
	const notify = useNotify();

	const handleOrder = async () => {
		setIsSending(true);
		try {
			await contract.methods
				.placeOrder(service.id)
				.send({ from: account, value: service.cost });
			notify('success', 'Order placed successfully!');
			navigate('/transaction-history');
		} catch (error) {
			notify('error', 'Order placement failed', error.message);
			setIsSending(false);
		}
	};

	if (!service) {
		return (
			<PageLayout title="Order a service">
				<LoadState error={error} />
			</PageLayout>
		);
	}

	const isOwnService = isSameAddress(account, service.owner);
	const canOrder = Boolean(contract) && service.isActive && !isOwnService;

	return (
		<PageLayout title="Order a service">
			<SimpleGrid
				columns={{ base: 1, md: 2 }}
				spacing={{ base: 6, md: 10 }}>
				<Box>
					<ServiceImage
						service={service}
						borderRadius={'xl'}
					/>
					<Text
						marginTop={5}
						color={'aclean.200'}>
						{service.category}
					</Text>
					<Heading
						as={'h2'}
						size={'lg'}>
						{service.name}
					</Heading>
					<Text
						marginTop={2}
						color={'whiteAlpha.800'}>
						{service.addressDetail}
					</Text>
				</Box>

				<Stack spacing={5}>
					<Card>
						<CardBody>
							<Stack spacing={4}>
								<Flex
									justifyContent={'space-between'}
									alignItems={'baseline'}>
									<Text>Total</Text>
									<Text
										fontSize={'2xl'}
										fontWeight={600}>
										{formatEth(service.cost)}
									</Text>
								</Flex>
								<Text color={'whiteAlpha.800'}>
									After ordering, contact the provider with your order number to
									agree on the time and place. Your payment is held by the
									contract until you confirm the work is done. If the work is
									started but not completed within 14 days, you can take a
									refund.
								</Text>
								<DetailField label="Phone">{service.phoneNumber}</DetailField>
								<DetailField label="Email">{service.email}</DetailField>
								<ButtonGroup>
									<Button
										variant={'primary'}
										isDisabled={!canOrder}
										isLoading={isSending}
										onClick={handleOrder}>
										Place Order
									</Button>
									<Button
										variant={'secondary'}
										onClick={() => navigate(-1)}>
										Back
									</Button>
								</ButtonGroup>
							</Stack>
						</CardBody>
					</Card>

					{service.isActive && <WalletPrompt purpose="order this service" />}
					{isOwnService && (
						<Alert
							status="warning"
							borderRadius={'xl'}
							color={'black'}>
							<AlertIcon />
							You cannot order your own service.
						</Alert>
					)}
					{!service.isActive && (
						<Alert
							status="warning"
							borderRadius={'xl'}
							color={'black'}>
							<AlertIcon />
							This service is no longer available.
						</Alert>
					)}
				</Stack>
			</SimpleGrid>
		</PageLayout>
	);
};
