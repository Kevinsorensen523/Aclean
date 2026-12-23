import { useParams } from 'react-router-dom';
import { ServiceDetail } from '../components/ServiceDetail';

export const DetailMyService = () => {
	const { id } = useParams();
	return (
		<ServiceDetail
			id={id}
			title={`Detail My Service ${id}`}
		/>
	);
};
