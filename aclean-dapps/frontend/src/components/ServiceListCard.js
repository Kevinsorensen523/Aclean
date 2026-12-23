import { Card, CardBody, Flex, Heading, Stack, Tag } from '@chakra-ui/react';
import { ServiceImage } from './ServiceImage';

// `children` holds the action buttons for this service.
export const ServiceListCard = ({ service, children }) => (
	<Card
		data-testid={`service-${service.id}`}
		direction={'row'}
		bgGradient="linear(to-br, black, aclean.500)"
		textColor={'white'}
		variant="outline">
		<ServiceImage
			service={service}
			maxW={{ base: '100%', sm: '150px' }}
		/>
		<CardBody>
			<Flex
				direction={'row'}
				justifyContent={'space-between'}
				flexWrap={'wrap'}
				alignItems={'center'}>
				<Stack direction={'column'}>
					<Tag
						width={'fit-content'}
						variant={'subtle'}
						colorScheme={'aclean'}
						size={'sm'}
						rounded={'full'}>
						{service.category}
					</Tag>
					<Heading
						as={'h2'}
						fontStyle={'italic'}>
						{service.name}
					</Heading>
				</Stack>
				<Flex gap={2}>{children}</Flex>
			</Flex>
		</CardBody>
	</Card>
);
