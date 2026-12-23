import {
	Card,
	CardBody,
	Heading,
	Image,
	SimpleGrid,
	Text,
} from '@chakra-ui/react';
import { PageLayout } from '../components/PageLayout';

const TEAM = [
	{
		name: 'Kevin Sorensen',
		studentId: '00000062002',
		program: 'Informatics 2021',
		role: 'Back-End Website and Blockchain Developer',
		photo: 'https://github.com/Kevinsorensen523.png?size=400',
	},
	{
		name: 'Adhitya Bagus Wicaksono',
		studentId: '00000048211',
		program: 'Informatics 2020',
		role: 'UI Designer and Front-End Website Developer',
		photo: 'https://github.com/adhityabaguswicaksono.png?size=400',
	},
];

export const AboutUs = () => (
	<PageLayout title="About AClean">
		<Text
			maxWidth={'2xl'}
			fontSize={'lg'}>
			AClean is a marketplace for air conditioner services. An Ethereum smart
			contract holds each payment until the customer confirms the work is done,
			so neither side has to trust the other with the money.
		</Text>

		<Heading
			as={'h2'}
			size={'lg'}
			marginTop={12}
			marginBottom={6}>
			The team
		</Heading>
		<SimpleGrid
			columns={{ base: 1, sm: 2 }}
			spacing={6}
			maxWidth={'2xl'}>
			{TEAM.map(({ name, studentId, program, role, photo }) => (
				<Card
					key={name}
					overflow={'hidden'}>
					<Image
						src={photo}
						alt={name}
						width={'full'}
						aspectRatio={1}
						objectFit={'cover'}
					/>
					<CardBody>
						<Heading
							as={'h3'}
							size={'md'}>
							{name}
						</Heading>
						<Text marginTop={2}>{role}</Text>
						<Text
							marginTop={2}
							fontSize={'sm'}
							color={'whiteAlpha.800'}>
							{program}, {studentId}
						</Text>
					</CardBody>
				</Card>
			))}
		</SimpleGrid>
	</PageLayout>
);
