import {
	Card,
	CardBody,
	Flex,
	Heading,
	Link as ChakraLink,
	SimpleGrid,
	Text,
} from '@chakra-ui/react';
import { Link } from 'react-router-dom';
import { ServiceImage } from './ServiceImage';
import { formatEth } from '../utilities/contractData';

export const ServiceGrid = ({ children }) => (
	<SimpleGrid
		columns={{ base: 1, sm: 2, lg: 3 }}
		spacing={6}>
		{children}
	</SimpleGrid>
);

// `children` holds the action buttons for this service.
export const ServiceListCard = ({ service, detailPath, children }) => (
	<Card
		data-testid={`service-${service.id}`}
		overflow={'hidden'}>
		<ServiceImage service={service} />
		<CardBody
			display={'flex'}
			flexDirection={'column'}>
			<Text
				fontSize={'sm'}
				color={'aclean.200'}>
				{service.category}
			</Text>
			<Heading
				as={'h3'}
				size={'md'}
				marginTop={1}>
				<ChakraLink
					as={Link}
					to={detailPath}>
					{service.name}
				</ChakraLink>
			</Heading>
			<Text
				marginTop={2}
				fontSize={'sm'}
				color={'whiteAlpha.800'}
				flex={1}>
				{service.addressDetail}
			</Text>
			<Flex
				marginTop={5}
				gap={3}
				alignItems={'center'}
				justifyContent={'space-between'}
				flexWrap={'wrap'}>
				<Text
					fontSize={'lg'}
					fontWeight={600}>
					{formatEth(service.cost)}
				</Text>
				{children}
			</Flex>
		</CardBody>
	</Card>
);
