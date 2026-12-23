import { Image } from '@chakra-ui/react';
import { isImageUrl } from '../utilities/contractData';

const DEFAULT_IMAGE =
	'https://media.pricebook.co.id/article/5e5e294ab92c2e49128b456b/5e5e294ab92c2e49128b456b_1638247494.jpg';

export const ServiceImage = ({ service, ...props }) => (
	<Image
		objectFit="cover"
		src={isImageUrl(service.logo) ? service.logo : DEFAULT_IMAGE}
		alt={service.name}
		{...props}
	/>
);
