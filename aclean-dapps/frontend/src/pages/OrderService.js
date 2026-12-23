import { useCallback, useState } from 'react';
import {
	Alert,
	AlertIcon,
	Button,
	ButtonGroup,
	Card,
	CardBody,
	Flex,
	Heading,
	Stack,
	Tag,
	Text,
} from '@chakra-ui/react';
import { CloseIcon } from '@chakra-ui/icons';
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
			<PageLayout title="Order Service">
				<LoadState error={error} />
			</PageLayout>
		);
	}

	const isOwnService = isSameAddress(account, service.owner);
	const canOrder = Boolean(contract) && service.isActive && !isOwnService;

	return (
		<PageLayout title="Order Service">
			<Stack spacing={3}>
				<Card
					width={'full'}
					direction={{ base: 'column', sm: 'row' }}
					overflow="hidden"
					bgGradient="linear(to-br, black, aclean.500)"
					textColor={'white'}
					variant="outline">
					<ServiceImage
						service={service}
						maxW="150px"
					/>
					<CardBody>
						<Tag
							variant={'subtle'}
							colorScheme="aclean"
							size={'sm'}
							rounded={'full'}
							mb={2}>
							{service.category}
						</Tag>
						<Heading
							size="xl"
							fontStyle={'italic'}>
							{service.name}
						</Heading>
						<Text fontFamily={'heading'}>{service.owner}</Text>
						<Text
							fontSize={'xl'}
							fontStyle={'italic'}>
							{formatEth(service.cost)}
						</Text>
					</CardBody>
				</Card>

				<Card
					bgGradient="linear(to-br, black, aclean.500)"
					variant="outline"
					textColor={'white'}>
					<CardBody>
						<Stack spacing="3">
							<Text>
								After ordering, contact the provider with your order number to
								agree on the time and place. Your payment is held by the contract
								until you confirm the work is done. If the work is started but
								not completed within 14 days, you can take a refund.
							</Text>
							<DetailField label="Phone Number">{service.phoneNumber}</DetailField>
							<DetailField label="Email Address">{service.email}</DetailField>
						</Stack>
					</CardBody>
				</Card>

				{service.isActive && <WalletPrompt purpose="order this service" />}
				{isOwnService && (
					<Alert
						status="warning"
						textColor={'black'}>
						<AlertIcon />
						You cannot order your own service.
					</Alert>
				)}
				{!service.isActive && (
					<Alert
						status="warning"
						textColor={'black'}>
						<AlertIcon />
						This service is no longer available.
					</Alert>
				)}
			</Stack>

			<Flex
				paddingTop={4}
				justifyContent={'center'}>
				<ButtonGroup>
					<Button
						leftIcon={<CloseIcon />}
						colorScheme={'red'}
						variant={'outline'}
						backgroundColor={'white'}
						fontWeight={500}
						onClick={() => navigate(-1)}>
						Back
					</Button>
					<Button
						colorScheme={'aclean'}
						fontWeight={500}
						isDisabled={!canOrder}
						isLoading={isSending}
						onClick={handleOrder}>
						Place Order
					</Button>
				</ButtonGroup>
			</Flex>
		</PageLayout>
	);
};
