import { render, screen } from '@testing-library/react';
import App from './App';
import { getDeployedContract } from './utilities/network';

jest.mock('./utilities/network', () => ({
	...jest.requireActual('./utilities/network'),
	getDeployedContract: jest.fn(),
}));

test('opens without a wallet and recommends MetaMask', async () => {
	getDeployedContract.mockResolvedValue({
		methods: { getAllServices: () => ({ call: async () => [] }) },
	});

	render(<App />);

	expect(await screen.findByText('No services to display')).toBeInTheDocument();
	expect(
		screen.getByText('We recommend installing MetaMask')
	).toBeInTheDocument();
	expect(screen.getByRole('note')).toHaveTextContent('No real money is used');
});
