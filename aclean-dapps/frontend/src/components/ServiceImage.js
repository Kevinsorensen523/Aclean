import { Image } from '@chakra-ui/react';
import { getCategoryImage } from '../utilities/categories';
import { isImageUrl } from '../utilities/contractData';

// Chakra shows the fallback while a custom logo loads, or if it is broken.
export const ServiceImage = ({ service, ...props }) => {
	const categoryImage = getCategoryImage(service.category);
	return (
		<Image
			src={isImageUrl(service.logo) ? service.logo : categoryImage}
			fallbackSrc={categoryImage}
			alt=""
			width={'full'}
			aspectRatio={'8 / 5'}
			objectFit={'cover'}
			{...props}
		/>
	);
};
