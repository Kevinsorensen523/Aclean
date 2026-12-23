import { useCallback } from 'react';
import { Card, CardBody, Heading, SimpleGrid, Stack } from '@chakra-ui/react';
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
			<PageLayout title={`Order #${id}`}>
				<LoadState error={error} />
			</PageLayout>
		);
	}

	const { order, service } = detail;
	return (
		<PageLayout title={`Order #${order.id}`}>
			<SimpleGrid
				columns={{ base: 1, md: 2 }}
				spacing={6}>
				<Card>
					<CardBody>
						<Stack spacing={4}>
							<Heading
								as={'h2'}
								size={'md'}>
								Payment
							</Heading>
							<OrderStatusTag status={order.status} />
							<DetailField label="Amount">{formatEth(order.price)}</DetailField>
							<DetailField label="Ordered on">
								{order.createdAt.toUTCString()}
							</DetailField>
							<DetailField label="Customer wallet">{order.user}</DetailField>
							<DetailField label="Provider wallet">{order.provider}</DetailField>
						</Stack>
					</CardBody>
				</Card>
				<Card>
					<CardBody>
						<Stack spacing={4}>
							<Heading
								as={'h2'}
								size={'md'}>
								Service
							</Heading>
							<DetailField label="Name">{service.name}</DetailField>
							<DetailField label="Service area">
								{service.addressDetail}
							</DetailField>
							<DetailField label="Phone">{service.phoneNumber}</DetailField>
							<DetailField label="Email">{service.email}</DetailField>
						</Stack>
					</CardBody>
				</Card>
			</SimpleGrid>
		</PageLayout>
	);
};
