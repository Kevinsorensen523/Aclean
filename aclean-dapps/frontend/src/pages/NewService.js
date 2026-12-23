import { useState } from 'react';
import {
	Button,
	ButtonGroup,
	Card,
	CardBody,
	Flex,
	FormControl,
	FormLabel,
	Input,
	Select,
	Stack,
	Textarea,
} from '@chakra-ui/react';
import { CloseIcon } from '@chakra-ui/icons';
import { useNavigate } from 'react-router-dom';
import { PageLayout } from '../components/PageLayout';
import { WalletRequired } from '../components/WalletRequired';
import { isImageUrl, parseEthToWei } from '../utilities/contractData';
import { useNotify } from '../utilities/useNotify';
import { useServiceContract } from '../utilities/useServiceContract';

const CATEGORIES = ['Cuci AC', 'Tambah Freon', 'Pasang AC'];
const OPTION_STYLE = { backgroundColor: '#00A991' };
const EMPTY_FORM = {
	logo: '',
	name: '',
	category: '',
	addressDetail: '',
	phoneNumber: '',
	email: '',
	cost: '',
};

// Returns an error message, or null when the form is valid.
const findFormError = ({ logo, ...required }) => {
	if (Object.values(required).some((value) => !value.trim())) {
		return 'Please fill in all required fields';
	}
	if (logo && !isImageUrl(logo)) return 'Logo must be an https:// image link';
	if (!parseEthToWei(required.cost)) {
		return 'Cost must be a number above 0, for example 0.01';
	}
	return null;
};

const NewServiceForm = () => {
	const { account, contract } = useServiceContract();
	const [form, setForm] = useState(EMPTY_FORM);
	const [isSending, setIsSending] = useState(false);
	const navigate = useNavigate();
	const notify = useNotify();

	const fieldProps = (name) => ({
		value: form[name],
		onChange: ({ target }) =>
			setForm((current) => ({ ...current, [name]: target.value })),
	});

	const addService = async () => {
		const formError = findFormError(form);
		if (formError) {
			notify('error', 'Check the form', formError);
			return;
		}

		setIsSending(true);
		try {
			await contract.methods
				.addService(
					form.logo,
					form.name,
					form.category,
					form.addressDetail,
					form.phoneNumber,
					form.email,
					parseEthToWei(form.cost)
				)
				.send({ from: account });
			notify('success', 'Service added successfully!');
			navigate('/my-service');
		} catch (error) {
			notify('error', 'Failed to add service', error.message);
			setIsSending(false);
		}
	};

	return (
		<>
			<Card
				width="full"
				bgGradient="linear(to-br, black, aclean.500)"
				variant="outline"
				textColor={'white'}>
				<CardBody>
					<Stack spacing="3">
						<FormControl>
							<FormLabel>Logo Link (optional)</FormLabel>
							<Input
								type={'url'}
								placeholder="https://example.com/logo.png"
								{...fieldProps('logo')}
							/>
						</FormControl>
						<FormControl isRequired>
							<FormLabel>Service Name</FormLabel>
							<Input
								placeholder="John Doe Service"
								{...fieldProps('name')}
							/>
						</FormControl>
						<FormControl isRequired>
							<FormLabel>Service Category</FormLabel>
							<Select {...fieldProps('category')}>
								<option
									value=""
									style={OPTION_STYLE}>
									Select Category...
								</option>
								{CATEGORIES.map((category) => (
									<option
										key={category}
										value={category}
										style={OPTION_STYLE}>
										{category}
									</option>
								))}
							</Select>
						</FormControl>
						<FormControl isRequired>
							<FormLabel>Address</FormLabel>
							<Textarea
								placeholder="Sesame Street Number 05, Los Angeles, USA"
								{...fieldProps('addressDetail')}
							/>
						</FormControl>
						<FormControl isRequired>
							<FormLabel>Phone Number</FormLabel>
							<Input
								type={'tel'}
								placeholder="+62 123-4678-9000"
								{...fieldProps('phoneNumber')}
							/>
						</FormControl>
						<FormControl isRequired>
							<FormLabel>Email Address</FormLabel>
							<Input
								type={'email'}
								placeholder="john.doe@email.com"
								{...fieldProps('email')}
							/>
						</FormControl>
						<FormControl isRequired>
							<FormLabel>Cost Service (ETH)</FormLabel>
							<Input
								inputMode={'decimal'}
								placeholder="0.01"
								{...fieldProps('cost')}
							/>
						</FormControl>
					</Stack>
				</CardBody>
			</Card>

			<Flex
				paddingTop={4}
				justifyContent={'center'}>
				<ButtonGroup>
					<Button
						leftIcon={<CloseIcon />}
						colorScheme={'red'}
						variant={'outline'}
						backgroundColor={'white'}
						fontWeight={500}
						onClick={() => navigate(-1)}>
						Cancel
					</Button>
					<Button
						colorScheme={'aclean'}
						fontWeight={500}
						isLoading={isSending}
						onClick={addService}>
						Save Service
					</Button>
				</ButtonGroup>
			</Flex>
		</>
	);
};

export const NewService = () => (
	<PageLayout title="New Service">
		<WalletRequired purpose="offer a service">
			<NewServiceForm />
		</WalletRequired>
	</PageLayout>
);
