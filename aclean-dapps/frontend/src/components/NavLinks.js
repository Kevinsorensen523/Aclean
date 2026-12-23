import { Link as ChakraLink } from '@chakra-ui/react';
import { NavLink } from 'react-router-dom';

const LINKS = [
	{ to: '/', label: 'Services' },
	{ to: '/transaction-history', label: 'My Orders' },
	{ to: '/my-service', label: 'My Services' },
	{ to: '/about-us', label: 'About' },
];

export const NavLinks = () =>
	LINKS.map(({ to, label }) => (
		<ChakraLink
			key={to}
			as={NavLink}
			to={to}
			end
			paddingY={1}
			whiteSpace={'nowrap'}
			borderBottom={'2px solid transparent'}
			_activeLink={{ borderColor: 'aclean.200' }}
			_hover={{ textDecoration: 'none', borderColor: 'aclean.500' }}>
			{label}
		</ChakraLink>
	));
