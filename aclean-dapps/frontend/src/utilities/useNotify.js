import { useCallback } from 'react';
import { useToast } from '@chakra-ui/react';

const TOAST_DURATION_MS = 5000;

export const useNotify = () => {
	const toast = useToast();
	return useCallback(
		(status, title, description) =>
			toast({
				status,
				title,
				description,
				duration: TOAST_DURATION_MS,
				isClosable: true,
			}),
		[toast]
	);
};
