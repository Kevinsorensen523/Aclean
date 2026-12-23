import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { ChakraProvider } from '@chakra-ui/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import {
	WALLET_STATUS,
	useServiceContract,
} from '../utilities/useServiceContract';
import { DetailService } from './DetailService';
import { DetailTransaction } from './DetailTransaction';
import { Home } from './Home';
import { MyService } from './MyService';
import { NewService } from './NewService';
import { OrderService } from './OrderService';
import { TransactionHistory } from './TransactionHistory';

jest.mock('../utilities/useServiceContract', () => ({
	...jest.requireActual('../utilities/useServiceContract'),
	useServiceContract: jest.fn(),
}));

const ME = '0xAAAA';
const OTHER = '0xBBBB';
const FAR_FUTURE = 9999999999n;
const TWO_ETH = 2000000000000000000n;

const service = (overrides) => ({
	id: 7n,
	logo: '',
	name: 'Split AC Deep Clean',
	category: 'AC Cleaning',
	addressDetail: 'Street 5',
	phoneNumber: '0812',
	email: 'a@b.c',
	cost: TWO_ETH,
	owner: OTHER,
	isActive: true,
	...overrides,
});
const order = (overrides) => ({
	id: 5n,
	user: ME,
	provider: OTHER,
	serviceId: 7n,
	price: TWO_ETH,
	createdAt: 1700000000n,
	refundableAt: 0n,
	status: 0n,
	...overrides,
});

// Builds a contract whose reads return `reads`, and records every transaction.
const connect = (reads, wallet) => {
	const sent = [];
	const methods = new Proxy(
		{},
		{
			get: (_, method) => (...args) => ({
				call: async () => reads[method],
				send: async (options) => {
					sent.push({ method, args, options });
				},
			}),
		}
	);
	useServiceContract.mockReturnValue({
		status: WALLET_STATUS.CONNECTED,
		account: ME,
		contract: { methods },
		readContract: { methods },
		...wallet,
	});
	return sent;
};

const renderAt = (path, route, element) =>
	render(
		<ChakraProvider>
			<MemoryRouter initialEntries={[path]}>
				<Routes>
					<Route
						path={route}
						element={element}
					/>
					<Route
						path="*"
						element={null}
					/>
				</Routes>
			</MemoryRouter>
		</ChakraProvider>
	);

test.each([
	['Confirm Completion', 'confirmOrder', { status: 1n, refundableAt: FAR_FUTURE }],
	['Cancel & Refund', 'cancelOrder', { status: 0n }],
	['Cancel & Refund', 'cancelOrder', { status: 1n, refundableAt: 1700000001n }],
	['Start Order', 'startOrder', { user: OTHER, provider: ME }],
])('"%s" sends the order ID, not the service ID', async (label, method, data) => {
	const sent = connect({
		getAllOrders: [order({ id: 0n, user: OTHER }), order(data)],
		getServiceById: service(),
	});
	renderAt('/h', '/h', <TransactionHistory />);

	const card = within(await screen.findByTestId('order-5'));
	expect(card.getByRole('link')).toHaveAttribute('href', '/detail-transaction/5');
	fireEvent.click(card.getByText(label));

	await waitFor(() => expect(sent).toHaveLength(1));
	expect(sent).toEqual([{ method, args: [5], options: { from: ME } }]);
	await waitFor(() => expect(card.getByText(label)).toBeEnabled());
});

test('hides the customer refund before the time limit', async () => {
	connect({
		getAllOrders: [order({ status: 1n, refundableAt: FAR_FUTURE })],
		getServiceById: service(),
	});
	renderAt('/h', '/h', <TransactionHistory />);

	const card = within(await screen.findByTestId('order-5'));
	expect(card.getByText(/can take a refund from/)).toBeInTheDocument();
	expect(card.queryByText('Cancel & Refund')).not.toBeInTheDocument();
});

test('ordering pays exactly the price in wei', async () => {
	const sent = connect({ getServiceById: service() });
	renderAt('/order/7', '/order/:id', <OrderService />);

	expect(await screen.findByText('2 ETH')).toBeInTheDocument();
	fireEvent.click(screen.getByText('Place Order'));

	await waitFor(() =>
		expect(sent).toEqual([
			{
				method: 'placeOrder',
				args: [7],
				options: { from: ME, value: '2000000000000000000' },
			},
		])
	);
});

test('blocks ordering your own service', async () => {
	connect({ getServiceById: service({ owner: ME.toLowerCase() }) });
	renderAt('/order/7', '/order/:id', <OrderService />);

	expect(await screen.findByText('Place Order')).toBeDisabled();
});

const fillServiceForm = (cost) => {
	const values = {
		'Service Name': 'AC Cleaning',
		'Service Category': 'AC Cleaning',
		'Service Area': 'Street 5',
		'Phone Number': '0812',
		'Email Address': 'a@b.c',
		'Cost Service (ETH)': cost,
	};
	Object.entries(values).forEach(([label, value]) =>
		fireEvent.change(
			screen.getByLabelText((text) => text.startsWith(label)),
			{ target: { value } }
		)
	);
	fireEvent.click(screen.getByText('Save Service'));
};

test('a new service saves a decimal price in wei', async () => {
	const sent = connect({});
	renderAt('/new', '/new', <NewService />);

	fillServiceForm('0.01');

	await waitFor(() => expect(sent).toHaveLength(1));
	expect(sent[0].args[6]).toBe('10000000000000000');
});

test('a new service with an invalid price is not sent', async () => {
	const sent = connect({});
	renderAt('/new', '/new', <NewService />);

	fillServiceForm('0');

	expect(await screen.findAllByText(/Cost must be a number/)).not.toHaveLength(0);
	expect(sent).toHaveLength(0);
});

test('my services link to and delete the permanent service ID', async () => {
	const sent = connect({ getServices: [service({ owner: ME })] });
	renderAt('/my', '/my', <MyService />);

	const card = within(await screen.findByTestId('service-7'));
	expect(card.getByRole('link')).toHaveAttribute('href', '/detail-my-service/7');
	fireEvent.click(card.getByText('Delete Service'));

	await waitFor(() => expect(sent).toHaveLength(1));
	expect(sent[0]).toMatchObject({ method: 'deleteService', args: [7] });
	await waitFor(() => expect(card.getByText('Delete Service')).toBeEnabled());
});

test('transaction detail shows the stored order', async () => {
	connect({ getAllOrders: [order({ status: 3n })], getServiceById: service() });
	renderAt('/t/5', '/t/:id', <DetailTransaction />);

	expect(await screen.findByText('Cancelled')).toBeInTheDocument();
	expect(screen.getByText('2 ETH')).toBeInTheDocument();
	expect(screen.getByText('Tue, 14 Nov 2023 22:13:20 GMT')).toBeInTheDocument();
});

describe('without a wallet', () => {
	const NO_WALLET = {
		status: WALLET_STATUS.MISSING,
		account: null,
		contract: null,
	};
	const INSTALL_TITLE = 'We recommend installing MetaMask';

	test('home lists services and recommends MetaMask', async () => {
		connect({ getAllServices: [service()] }, NO_WALLET);
		renderAt('/', '/', <Home />);

		expect(await screen.findByTestId('service-7')).toBeInTheDocument();
		expect(screen.getByText(INSTALL_TITLE)).toBeInTheDocument();
		screen
			.getAllByRole('link', { name: 'Install MetaMask' })
			.forEach((link) =>
				expect(link).toHaveAttribute('href', 'https://metamask.io/download/')
			);
	});

	test('service details can be read', async () => {
		connect({ getServiceById: service(), getAllOrders: [] }, NO_WALLET);
		renderAt('/s/7', '/s/:id', <DetailService />);

		expect(await screen.findByText('Split AC Deep Clean')).toBeInTheDocument();
	});

	test('the order page shows the service but blocks ordering', async () => {
		connect({ getServiceById: service() }, NO_WALLET);
		renderAt('/order/7', '/order/:id', <OrderService />);

		expect(await screen.findByText('Place Order')).toBeDisabled();
		expect(screen.getByText(INSTALL_TITLE)).toBeInTheDocument();
	});

	test.each([
		['My services', <MyService />],
		['My orders', <TransactionHistory />],
		['Offer a service', <NewService />],
	])('%s recommends MetaMask instead of looking empty', (_, page) => {
		connect({}, NO_WALLET);
		renderAt('/p', '/p', page);

		expect(screen.getByText(INSTALL_TITLE)).toBeInTheDocument();
		expect(screen.queryByText(/yet\./)).not.toBeInTheDocument();
	});
});

test('a failed load shows the reason instead of an empty list', async () => {
	connect({}, { readContract: null, readError: new Error('Ganache is off') });
	renderAt('/', '/', <Home />);

	expect(await screen.findByText('Ganache is off')).toBeInTheDocument();
	expect(screen.queryByText(/No services to display/)).not.toBeInTheDocument();
});
