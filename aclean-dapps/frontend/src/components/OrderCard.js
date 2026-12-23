import {
	Box,
	Button,
	Card,
	CardBody,
	Flex,
	Heading,
	Link as ChakraLink,
	Stack,
	Text,
} from '@chakra-ui/react';
import { ArrowForwardIcon } from '@chakra-ui/icons';
import { Link as ReactRouterLink } from 'react-router-dom';
import { OrderStatusTag } from './OrderStatusTag';
import { ORDER_STATUS, formatEth } from '../utilities/contractData';

// `children` holds the action buttons for this order.
export const OrderCard = ({ order, serviceName, counterparty, children }) => (
	<Card
		data-testid={`order-${order.id}`}
		bgGradient="linear(to-br, black, aclean.500)"
		textColor={'white'}
		variant="outline">
		<CardBody>
			<Flex
				direction={'row'}
				justifyContent={'space-between'}
				flexWrap={'wrap'}
				alignItems={'center'}>
				<Stack direction={'column'}>
					<OrderStatusTag status={order.status} />
					<Box>
						<Text fontSize={'xs'}>
							Order #{order.id} · {order.createdAt.toUTCString()}
						</Text>
						<Heading
							as={'h2'}
							fontStyle={'italic'}>
							{serviceName}
						</Heading>
						<Text fontFamily={'heading'}>{counterparty}</Text>
						{order.status === ORDER_STATUS.IN_PROGRESS && (
							<Text fontSize={'xs'}>
								If not confirmed, the customer can take a refund from{' '}
								{order.refundableAt.toUTCString()}
							</Text>
						)}
					</Box>
				</Stack>
				<Stack direction={'column'}>
					<Text
						fontFamily={'heading'}
						fontStyle={'italic'}
						fontWeight={700}
						marginBottom={-2}
						textAlign={'end'}>
						Total
					</Text>
					<Text
						fontSize={'3xl'}
						fontStyle={'italic'}
						fontWeight={700}
						textAlign={'end'}>
						{formatEth(order.price)}
					</Text>
					<ChakraLink
						as={ReactRouterLink}
						to={`/detail-transaction/${order.id}`}>
						<Button
							rightIcon={<ArrowForwardIcon />}
							size={'sm'}
							textColor={'aclean.500'}
							fontWeight={500}
							backgroundColor={'white'}>
							Detail Transaction
						</Button>
					</ChakraLink>
					{children}
				</Stack>
			</Flex>
		</CardBody>
	</Card>
);
