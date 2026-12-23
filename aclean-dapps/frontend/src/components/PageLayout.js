import { Box, Container, Flex, Heading } from '@chakra-ui/react';
import { NavigationBar } from './NavigationBar';
import { FooterBar } from './FooterBar';

export const PageLayout = ({ title, children }) => (
	<Flex
		direction={'column'}
		minHeight={'100dvh'}>
		<NavigationBar />
		<Box
			as="main"
			flex={1}>
			<Container
				maxWidth={'container.xl'}
				paddingY={{ base: 8, md: 12 }}>
				{title && (
					<Heading
						as={'h1'}
						marginBottom={8}>
						{title}
					</Heading>
				)}
				{children}
			</Container>
		</Box>
		<FooterBar />
	</Flex>
);
