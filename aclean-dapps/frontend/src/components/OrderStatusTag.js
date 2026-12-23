import { Tag } from '@chakra-ui/react';
import { ORDER_STATUS_LABEL } from '../utilities/contractData';

export const OrderStatusTag = ({ status }) => (
	<Tag
		width={'fit-content'}
		variant={'subtle'}
		colorScheme={ORDER_STATUS_LABEL[status].color}
		size={'sm'}
		rounded={'full'}>
		{ORDER_STATUS_LABEL[status].text}
	</Tag>
);
