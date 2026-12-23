import { useCallback } from 'react';
import { Heading, SimpleGrid, Stack, Text } from '@chakra-ui/react';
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

const ServiceCard = ({ service, finishedOrders, children }) => (
	<SimpleGrid
		columns={{ base: 1, md: 2 }}
		spacing={{ base: 6, md: 10 }}>
		<ServiceImage
			service={service}
			borderRadius={'xl'}
		/>
		<Stack spacing={4}>
			<Text color={'aclean.200'}>{service.category}</Text>
			<Heading as={'h1'}>{service.name}</Heading>
			<Text
				fontSize={'2xl'}
				fontWeight={600}>
				{formatEth(service.cost)}
			</Text>
			<DetailField label="Service area">{service.addressDetail}</DetailField>
			<DetailField label="Phone">{service.phoneNumber}</DetailField>
			<DetailField label="Email">{service.email}</DetailField>
			<DetailField label="Provider wallet">{service.owner}</DetailField>
			<DetailField label="Completed orders">{finishedOrders}</DetailField>
			{children}
		</Stack>
	</SimpleGrid>
);

// `renderActions` receives the loaded service.
export const ServiceDetail = ({ id, renderActions }) => {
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
			<PageLayout>
				<LoadState error={error} />
			</PageLayout>
		);
	}

	return (
		<PageLayout>
			<ServiceCard {...detail}>{renderActions?.(detail.service)}</ServiceCard>
		</PageLayout>
	);
};
