import { Button, Text } from '@chakra-ui/react';
import { Link } from 'react-router-dom';
import { PageLayout } from '../components/PageLayout';

export const NotFound = () => (
	<PageLayout title="Page not found">
		<Text marginBottom={6}>This page does not exist or has moved.</Text>
		<Button
			as={Link}
			to="/"
			variant={'primary'}>
			Browse services
		</Button>
	</PageLayout>
);
