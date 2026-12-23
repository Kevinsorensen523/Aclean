import { Box, Container, Heading } from '@chakra-ui/react';
import { NavigationBar } from './NavigationBar';
import { FooterBar } from './FooterBar';

export const PageLayout = ({ title, children }) => (
	<Box
		maxWidth={'full'}
		bgColor={'black'}
		textColor={'white'}
		minHeight={'100dvh'}>
		<NavigationBar />
		<Container
			maxWidth={'container.xl'}
			paddingY={8}>
			{title && (
				<Heading
					as={'h1'}
					marginBottom={4}>
					{title}
				</Heading>
			)}
			{children}
		</Container>
		<FooterBar />
	</Box>
);
