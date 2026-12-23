import { Card, CardBody } from '@chakra-ui/react';

export const EmptyCard = ({ isError = false, children }) => (
	<Card
		borderColor={isError ? 'red.300' : 'aclean.700'}
		borderStyle={isError ? 'solid' : 'dashed'}>
		<CardBody
			paddingY={10}
			textAlign={'center'}>
			{children}
		</CardBody>
	</Card>
);
