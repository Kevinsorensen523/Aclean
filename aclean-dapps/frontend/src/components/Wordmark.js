import { Link as ChakraLink } from '@chakra-ui/react';
import { Link } from 'react-router-dom';

export const Wordmark = () => (
	<ChakraLink
		as={Link}
		to="/"
		fontFamily={'heading'}
		fontSize={'4xl'}
		fontStyle={'italic'}
		fontWeight={700}
		lineHeight={1}
		_hover={{ textDecoration: 'none' }}>
		AClean
	</ChakraLink>
);
