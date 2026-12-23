import {
	Box,
	Button,
	Card,
	CardBody,
	Flex,
	Heading,
	Text,
} from '@chakra-ui/react';
import { Link } from 'react-router-dom';
import { OrderStatusTag } from './OrderStatusTag';
import { ORDER_STATUS, formatEth } from '../utilities/contractData';

// `children` holds the action buttons for this order.
export const OrderCard = ({ order, serviceName, counterparty, children }) => (
	<Card data-testid={`order-${order.id}`}>
		<CardBody>
			<Flex
				justifyContent={'space-between'}
				flexWrap={'wrap'}
				gap={5}>
				<Box
					flex={1}
					minWidth={'240px'}>
					<OrderStatusTag status={order.status} />
					<Heading
						as={'h3'}
						size={'md'}
						marginTop={2}>
						{serviceName}
					</Heading>
					<Text
						marginTop={2}
						fontSize={'sm'}
						color={'whiteAlpha.800'}>
						Order #{order.id}, {order.createdAt.toUTCString()}
					</Text>
					<Text
						fontSize={'sm'}
						color={'whiteAlpha.800'}
						overflowWrap={'anywhere'}>
						{counterparty}
					</Text>
					{order.status === ORDER_STATUS.IN_PROGRESS && (
						<Text
							marginTop={2}
							fontSize={'sm'}>
							If not confirmed, the customer can take a refund from{' '}
							{order.refundableAt.toUTCString()}
						</Text>
					)}
				</Box>
				<Box>
					<Text
						fontSize={'xl'}
						fontWeight={600}>
						{formatEth(order.price)}
					</Text>
					<Flex
						marginTop={3}
						gap={2}
						flexWrap={'wrap'}>
						{children}
						<Button
							as={Link}
							to={`/detail-transaction/${order.id}`}
							size={'sm'}
							variant={'secondary'}>
							Details
						</Button>
					</Flex>
				</Box>
			</Flex>
		</CardBody>
	</Card>
);
