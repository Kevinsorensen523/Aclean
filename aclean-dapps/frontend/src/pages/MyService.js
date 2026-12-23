import { useCallback, useState } from 'react';
import { Button, Flex, Link as ChakraLink, Stack } from '@chakra-ui/react';
import { AddIcon, ArrowForwardIcon, DeleteIcon } from '@chakra-ui/icons';
import { Link as ReactRouterLink } from 'react-router-dom';
import { EmptyCard } from '../components/EmptyCard';
import { LoadState } from '../components/LoadState';
import { PageLayout } from '../components/PageLayout';
import { ServiceListCard } from '../components/ServiceListCard';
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
			<Flex
				justifyContent={'flex-end'}
				marginBottom={4}>
				<ChakraLink
					as={ReactRouterLink}
					to={'/new-service'}>
					<Button
						leftIcon={<AddIcon />}
						colorScheme="aclean">
						New Service
					</Button>
				</ChakraLink>
			</Flex>
			<Stack direction={'column'}>
				{services.length === 0 && <EmptyCard>No services to display</EmptyCard>}
				{services.map((service) => (
					<ServiceListCard
						key={service.id}
						service={service}>
						<ChakraLink
							as={ReactRouterLink}
							to={`/detail-my-service/${service.id}`}>
							<Button
								rightIcon={<ArrowForwardIcon />}
								size={'sm'}
								textColor={'aclean.500'}
								fontWeight={500}
								backgroundColor={'white'}>
								Detail Service
							</Button>
						</ChakraLink>
						<Button
							leftIcon={<DeleteIcon />}
							size={'sm'}
							colorScheme="red"
							isDisabled={isSending}
							onClick={() => deleteService(service.id)}>
							Delete Service
						</Button>
					</ServiceListCard>
				))}
			</Stack>
		</>
	);
};

export const MyService = () => (
	<PageLayout title="My Service">
		<WalletRequired purpose="manage your services">
			<MyServiceList />
		</WalletRequired>
	</PageLayout>
);
