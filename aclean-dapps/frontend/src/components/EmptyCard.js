import { Card, CardBody, Heading } from '@chakra-ui/react';

export const EmptyCard = ({ children }) => (
	<Card
		bgGradient="linear(to-br, black, red.500)"
		textColor={'white'}
		variant="outline">
		<CardBody>
			<Heading
				size={'lg'}
				textAlign={'center'}>
				{children}
			</Heading>
		</CardBody>
	</Card>
);
