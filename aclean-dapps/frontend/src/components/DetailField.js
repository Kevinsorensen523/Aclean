import { Box, Text } from '@chakra-ui/react';

export const DetailField = ({ label, children }) => (
	<Box>
		<Text
			fontSize={'sm'}
			color={'whiteAlpha.700'}>
			{label}
		</Text>
		<Box overflowWrap={'anywhere'}>{children}</Box>
	</Box>
);
