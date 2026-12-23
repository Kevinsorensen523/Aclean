import { useState } from 'react';
import {
	Button,
	ButtonGroup,
	Card,
	CardBody,
	FormControl,
	FormLabel,
	Input,
	Select,
	Stack,
	Textarea,
} from '@chakra-ui/react';
import { useNavigate } from 'react-router-dom';
import { PageLayout } from '../components/PageLayout';
import { WalletRequired } from '../components/WalletRequired';
import { CATEGORIES } from '../utilities/categories';
import { isImageUrl, parseEthToWei } from '../utilities/contractData';
import { useNotify } from '../utilities/useNotify';
import { useServiceContract } from '../utilities/useServiceContract';

const OPTION_STYLE = { backgroundColor: '#00241E' };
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
			<Card maxWidth={'2xl'}>
				<CardBody>
					<Stack spacing={5}>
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
								placeholder="Split AC deep clean"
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
							<FormLabel>Service Area</FormLabel>
							<Textarea
								placeholder="Kebayoran Baru, South Jakarta"
								{...fieldProps('addressDetail')}
							/>
						</FormControl>
						<FormControl isRequired>
							<FormLabel>Phone Number</FormLabel>
							<Input
								type={'tel'}
								placeholder="+62 800 555 0100"
								{...fieldProps('phoneNumber')}
							/>
						</FormControl>
						<FormControl isRequired>
							<FormLabel>Email Address</FormLabel>
							<Input
								type={'email'}
								placeholder="you@example.com"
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

			<ButtonGroup marginTop={6}>
				<Button
					variant={'primary'}
					isLoading={isSending}
					onClick={addService}>
					Save Service
				</Button>
				<Button
					variant={'secondary'}
					onClick={() => navigate(-1)}>
					Cancel
				</Button>
			</ButtonGroup>
		</>
	);
};

export const NewService = () => (
	<PageLayout title="Offer a service">
		<WalletRequired purpose="offer a service">
			<NewServiceForm />
		</WalletRequired>
	</PageLayout>
);
