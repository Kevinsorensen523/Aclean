import { useCallback, useState } from 'react';
import { Button, Heading, Stack } from '@chakra-ui/react';
import { EmptyCard } from '../components/EmptyCard';
import { LoadState } from '../components/LoadState';
import { OrderCard } from '../components/OrderCard';
import { PageLayout } from '../components/PageLayout';
import { WalletRequired } from '../components/WalletRequired';
import {
	ORDER_STATUS,
	canCustomerCancel,
	isSameAddress,
	toOrder,
	toService,
} from '../utilities/contractData';
import { useContractData } from '../utilities/useContractData';
import { useNotify } from '../utilities/useNotify';
import { useServiceContract } from '../utilities/useServiceContract';

const EMPTY_MESSAGE = 'No transactions to display';

// Loaded by ID because getAllServices() leaves out deleted services.
const loadServiceNames = async (contract, orders) => {
	const ids = [...new Set(orders.map(({ serviceId }) => serviceId))];
	const services = await Promise.all(
		ids.map((id) => contract.methods.getServiceById(id).call())
	);
	return Object.fromEntries(
		services.map(toService).map(({ id, name }) => [id, name])
	);
};

const OrderLists = () => {
	const { account, contract } = useServiceContract();
	const loadOrders = useCallback(
		async (readContract) => {
			const rawOrders = await readContract.methods.getAllOrders().call();
			const orders = rawOrders
				.map(toOrder)
				.filter(
					({ user, provider }) =>
						isSameAddress(user, account) || isSameAddress(provider, account)
				);
			return {
				orders,
				serviceNames: await loadServiceNames(readContract, orders),
			};
		},
		[account]
	);
	const { data, error, reload } = useContractData(loadOrders);
	const [isSending, setIsSending] = useState(false);
	const notify = useNotify();

	const sendAction = async (method, orderId, doneText) => {
		setIsSending(true);
		try {
			await contract.methods[method](orderId).send({ from: account });
			notify('success', `Order #${orderId} ${doneText}`);
			await reload();
		} catch (error) {
			notify('error', `Order #${orderId} was not updated`, error.message);
		} finally {
			setIsSending(false);
		}
	};

	const renderAction = (order, { method, label, doneText, colorScheme }) => (
		<Button
			size={'sm'}
			colorScheme={colorScheme}
			isDisabled={isSending}
			onClick={() => sendAction(method, order.id, doneText)}>
			{label}
		</Button>
	);

	const renderCancel = (order) =>
		renderAction(order, {
			method: 'cancelOrder',
			label: 'Cancel & Refund',
			doneText: 'cancelled and refunded',
			colorScheme: 'red',
		});

	if (!data) return <LoadState error={error} />;

	const { orders, serviceNames } = data;
	const customerOrders = orders.filter(({ user }) =>
		isSameAddress(user, account)
	);
	const providerOrders = orders.filter(({ provider }) =>
		isSameAddress(provider, account)
	);

	return (
		<>
			<Heading
				as={'h2'}
				size={'md'}
				marginBottom={4}>
				Your Orders (as Customer)
			</Heading>
			<Stack direction={'column'}>
				{customerOrders.length === 0 && <EmptyCard>{EMPTY_MESSAGE}</EmptyCard>}
				{customerOrders.map((order) => (
					<OrderCard
						key={order.id}
						order={order}
						serviceName={serviceNames[order.serviceId]}
						counterparty={`Service Provider: ${order.provider}`}>
						{order.status === ORDER_STATUS.IN_PROGRESS &&
							renderAction(order, {
								method: 'confirmOrder',
								label: 'Confirm Completion',
								doneText: 'confirmed',
								colorScheme: 'green',
							})}
						{canCustomerCancel(order) && renderCancel(order)}
					</OrderCard>
				))}
			</Stack>

			<Heading
				as={'h2'}
				size={'md'}
				marginTop={8}
				marginBottom={4}>
				Orders for Your Services (as Service Provider)
			</Heading>
			<Stack direction={'column'}>
				{providerOrders.length === 0 && <EmptyCard>{EMPTY_MESSAGE}</EmptyCard>}
				{providerOrders.map((order) => (
					<OrderCard
						key={order.id}
						order={order}
						serviceName={serviceNames[order.serviceId]}
						counterparty={`Customer: ${order.user}`}>
						{order.status === ORDER_STATUS.PENDING &&
							renderAction(order, {
								method: 'startOrder',
								label: 'Start Order',
								doneText: 'started',
								colorScheme: 'orange',
							})}
						{[ORDER_STATUS.PENDING, ORDER_STATUS.IN_PROGRESS].includes(
							order.status
						) && renderCancel(order)}
					</OrderCard>
				))}
			</Stack>
		</>
	);
};

export const TransactionHistory = () => (
	<PageLayout title="Transaction History">
		<WalletRequired purpose="see your transactions">
			<OrderLists />
		</WalletRequired>
	</PageLayout>
);
