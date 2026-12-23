import { Button } from '@chakra-ui/react';
import { Link, useParams } from 'react-router-dom';
import { ServiceDetail } from '../components/ServiceDetail';

const renderActions = (service) =>
	service.isActive && (
		<Button
			as={Link}
			to={`/order-service/${service.id}`}
			variant={'primary'}
			alignSelf={'flex-start'}>
			Order this service
		</Button>
	);

export const DetailService = () => {
	const { id } = useParams();
	return (
		<ServiceDetail
			id={id}
			renderActions={renderActions}
		/>
	);
};
