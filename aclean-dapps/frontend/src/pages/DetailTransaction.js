import { useCallback } from 'react';
import { Card, CardBody, Divider, Heading, Stack } from '@chakra-ui/react';
import { useParams } from 'react-router-dom';
import { DetailField } from '../components/DetailField';
import { LoadState } from '../components/LoadState';
import { OrderStatusTag } from '../components/OrderStatusTag';
import { PageLayout } from '../components/PageLayout';
import { formatEth, toOrder, toService } from '../utilities/contractData';
import { useContractData } from '../utilities/useContractData';

export const DetailTransaction = () => {
	const { id } = useParams();
	const loadDetail = useCallback(
		async (contract) => {
			const rawOrders = await contract.methods.getAllOrders().call();
			const order = rawOrders.map(toOrder).find((o) => String(o.id) === id);
			if (!order) throw new Error(`Order #${id} does not exist`);
			const rawService = await contract.methods
				.getServiceById(order.serviceId)
				.call();
			return { order, service: toService(rawService) };
		},
		[id]
	);
	const { data: detail, error } = useContractData(loadDetail);

	if (!detail) {
		return (
			<PageLayout title={`Detail Transaction History ${id}`}>
				<LoadState error={error} />
			</PageLayout>
		);
	}

	const { order, service } = detail;
	return (
		<PageLayout title={`Detail Transaction History ${order.id}`}>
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
							Detail Transaction
						</Heading>
						<DetailField label="Transaction ID">{order.id}</DetailField>
						<DetailField label="Status">
							<OrderStatusTag status={order.status} />
						</DetailField>
						<DetailField label="Transaction Date">
							{order.createdAt.toUTCString()}
						</DetailField>
						<DetailField label="From">{order.user}</DetailField>
						<DetailField label="To">{order.provider}</DetailField>
						<DetailField label="Amount">{formatEth(order.price)}</DetailField>
						<Divider />
						<Heading
							as={'h2'}
							textAlign={'center'}
							fontStyle={'italic'}>
							Detail The Service
						</Heading>
						<DetailField label="Title Service">{service.name}</DetailField>
						<DetailField label="Address">{service.addressDetail}</DetailField>
						<DetailField label="Phone Number">{service.phoneNumber}</DetailField>
						<DetailField label="Email Address">{service.email}</DetailField>
					</Stack>
				</CardBody>
			</Card>
		</PageLayout>
	);
};
