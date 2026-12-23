import {
	Heading,
	Box,
	Container,
	Text,
	Flex,
	Card,
	CardBody,
	Image,
	Stack,
} from '@chakra-ui/react';
import { FooterBar } from '../components/FooterBar';
import { NavigationBar } from '../components/NavigationBar';

export const AboutUs = () => {
	return (
		<Box
			maxWidth={'full'}
			bgColor={'black'}
			textColor={'white'}
			minHeight={'100dvh'}>
			<NavigationBar />
			<Container
				maxWidth={'container.xl'}
				paddingY={8}>
				<Heading
					as={'h1'}
					fontSize={'6xl'}
					marginBottom={4}
					fontStyle={'italic'}
					textAlign={'center'}>
					AClean
				</Heading>

				<Text textAlign={'center'}>
					AClean is a high quality and trusted air conditioning maintenance
					service because it uses a blockchain system in the use of its
					technology. You can use various payment methods commonly used in
					cryptocurrency technology, so you can trust us at the highest level.
				</Text>

				<Box paddingY={8}>
					<Heading
						as={'h3'}
						fontSize={'3xl'}
						marginBottom={4}
						fontStyle={'italic'}
						textAlign={'center'}>
						The Team behind the AClean Website
					</Heading>

					<Flex
						gap={6}
						justifyContent={'center'}>
						<Card
							width="full"
							bgGradient="linear(to-br, black, aclean.500)"
							variant="outline"
							textColor={'white'}
							maxW="sm">
							<CardBody>
								<Image
									src="https://github.com/adhityabaguswicaksono.png?size=400"
									alt="Adhitya Bagus Wicaksono"
									width="full"
									borderRadius="lg"
								/>
								<Stack
									mt="6"
									spacing="1"
									textAlign={'center'}>
									<Heading fontStyle={'italic'}>
										Adhitya Bagus Wicaksono
									</Heading>
									<Heading size={'md'}>00000048211</Heading>
									<Text>Informatics 2020</Text>
									<Text>UI Designer and Front-End Website Developer</Text>
								</Stack>
							</CardBody>
						</Card>
						<Card
							width="full"
							bgGradient="linear(to-br, black, aclean.500)"
							variant="outline"
							textColor={'white'}
							maxW="sm">
							<CardBody>
								<Image
									src="https://github.com/Kevinsorensen523.png?size=400"
									alt="Kevin Sorensen"
									width="full"
									borderRadius="lg"
								/>
								<Stack
									mt="6"
									spacing="1"
									textAlign={'center'}>
									<Heading fontStyle={'italic'}>Kevin Sorensen</Heading>
									<Heading size={'md'}>00000062002</Heading>
									<Text>Informatics 2021</Text>
									<Text>Back-End Website and Blockchain Developer</Text>
								</Stack>
							</CardBody>
						</Card>
					</Flex>
				</Box>
			</Container>

			<FooterBar />
		</Box>
	);
};
