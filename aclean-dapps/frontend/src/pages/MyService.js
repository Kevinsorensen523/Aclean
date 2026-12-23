import { useCallback, useState } from 'react';
import { Button } from '@chakra-ui/react';
import { Link } from 'react-router-dom';
import { EmptyCard } from '../components/EmptyCard';
import { LoadState } from '../components/LoadState';
import { PageLayout } from '../components/PageLayout';
import { ServiceGrid, ServiceListCard } from '../components/ServiceListCard';
import { WalletRequired } from '../components/WalletRequired';
import { toService } from '../utilities/contractData';
import { useContractData } from '../utilities/useContractData';
import { useNotify } from '../utilities/useNotify';
import { useServiceContract } from '../utilities/useServiceContract';

const MyServiceList = () => {
	const { account, contract } = useServiceContract();
	const loadServices = useCallback(
		async (readContract) =>
			(await readContract.methods.getServices(account).call()).map(toService),
		[account]
	);
	const { data: services, error, reload } = useContractData(loadServices);
	const [isSending, setIsSending] = useState(false);
	const notify = useNotify();

	const deleteService = async (serviceId) => {
		setIsSending(true);
		try {
			await contract.methods.deleteService(serviceId).send({ from: account });
			notify('success', 'Service deleted.');
			await reload();
		} catch (error) {
			notify('error', 'Error deleting service.', error.message);
		} finally {
			setIsSending(false);
		}
	};

	if (!services) return <LoadState error={error} />;

	return (
		<>
			<Button
				as={Link}
				to="/new-service"
				variant={'primary'}
				marginBottom={6}>
				Offer a service
			</Button>
			{services.length === 0 && (
				<EmptyCard>You have not offered any services yet.</EmptyCard>
			)}
			<ServiceGrid>
				{services.map((service) => (
					<ServiceListCard
						key={service.id}
						service={service}
						detailPath={`/detail-my-service/${service.id}`}>
						<Button
							size={'sm'}
							variant={'danger'}
							isDisabled={isSending}
							onClick={() => deleteService(service.id)}>
							Delete Service
						</Button>
					</ServiceListCard>
				))}
			</ServiceGrid>
		</>
	);
};

export const MyService = () => (
	<PageLayout title="My services">
		<WalletRequired purpose="manage your services">
			<MyServiceList />
		</WalletRequired>
	</PageLayout>
);
