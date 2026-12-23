import { Button, Flex, Link as ChakraLink } from '@chakra-ui/react';
import { ArrowForwardIcon } from '@chakra-ui/icons';
import { Link as ReactRouterLink, useParams } from 'react-router-dom';
import { ServiceDetail } from '../components/ServiceDetail';

export const DetailService = () => {
	const { id } = useParams();

	const renderActions = (service) =>
		service.isActive && (
			<Flex
				paddingTop={4}
				justifyContent={'center'}>
				<ChakraLink
					as={ReactRouterLink}
					to={`/order-service/${service.id}`}>
					<Button
						rightIcon={<ArrowForwardIcon />}
						colorScheme={'aclean'}
						fontWeight={500}>
						Order Service
					</Button>
				</ChakraLink>
			</Flex>
		);

	return (
		<ServiceDetail
			id={id}
			title="Detail Service"
			renderActions={renderActions}
		/>
	);
};
