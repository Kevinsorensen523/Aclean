import { useCallback } from 'react';
import {
	Card,
	CardBody,
	CardFooter,
	Center,
	Divider,
	Heading,
	Stack,
	Text,
} from '@chakra-ui/react';
import { DetailField } from './DetailField';
import { LoadState } from './LoadState';
import { PageLayout } from './PageLayout';
import { ServiceImage } from './ServiceImage';
import {
	ORDER_STATUS,
	formatEth,
	toOrder,
	toService,
} from '../utilities/contractData';
import { useContractData } from '../utilities/useContractData';

const ServiceCard = ({ service, finishedOrders }) => (
	<Card
		bgGradient="linear(to-br, black, aclean.500)"
		variant="outline"
		textColor={'white'}>
		<CardBody>
			<Stack spacing="3">
				<Heading
					as={'h2'}
					textAlign={'center'}
					fontStyle={'italic'}>
					{service.name}
				</Heading>
				<Center>
					<ServiceImage
						service={service}
						borderRadius={'lg'}
						boxSize={'sm'}
					/>
				</Center>
				<DetailField label="Owner Service">{service.owner}</DetailField>
				<DetailField label="Category">{service.category}</DetailField>
				<DetailField label="Address Owner">{service.addressDetail}</DetailField>
				<DetailField label="Phone Number">{service.phoneNumber}</DetailField>
				<DetailField label="Email Address">{service.email}</DetailField>
				<DetailField label="Finished Order">
					{finishedOrders} Finished Orders
				</DetailField>
			</Stack>
		</CardBody>
		<Divider />
		<CardFooter>
			<Stack
				width={'full'}
				spacing={'-8'}
				textAlign={'center'}>
				<Text
					fontSize={'xl'}
					fontFamily={'heading'}
					fontWeight={700}
					fontStyle={'italic'}>
					Price
				</Text>
				<Text fontSize={'4xl'}>{formatEth(service.cost)}</Text>
			</Stack>
		</CardFooter>
	</Card>
);

// `renderActions` receives the loaded service.
export const ServiceDetail = ({ id, title, renderActions }) => {
	const loadDetail = useCallback(
		async (contract) => {
			const [rawService, rawOrders] = await Promise.all([
				contract.methods.getServiceById(id).call(),
				contract.methods.getAllOrders().call(),
			]);
			const service = toService(rawService);
			const finishedOrders = rawOrders
				.map(toOrder)
				.filter(
					(order) =>
						order.serviceId === service.id &&
						order.status === ORDER_STATUS.COMPLETED
				).length;
			return { service, finishedOrders };
		},
		[id]
	);
	const { data: detail, error } = useContractData(loadDetail);

	if (!detail) {
		return (
			<PageLayout title={title}>
				<LoadState error={error} />
			</PageLayout>
		);
	}

	return (
		<PageLayout title={title}>
			<ServiceCard {...detail} />
			{renderActions?.(detail.service)}
		</PageLayout>
	);
};
