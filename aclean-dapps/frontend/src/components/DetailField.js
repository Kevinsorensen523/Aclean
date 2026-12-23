import { Box, Stack, Text } from '@chakra-ui/react';

export const DetailField = ({ label, children }) => (
	<Stack spacing={'-3'}>
		<Text
			fontSize={'xl'}
			fontFamily={'heading'}
			fontWeight={700}
			fontStyle={'italic'}>
			{label}
		</Text>
		<Box>{children}</Box>
	</Stack>
);
