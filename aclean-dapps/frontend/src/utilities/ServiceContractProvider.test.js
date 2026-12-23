import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { ChakraProvider } from '@chakra-ui/react';
import { WalletButton } from '../components/WalletButton';
import { getDeployedContract } from './network';
import { ServiceContractProvider } from './ServiceContractProvider';
import { useServiceContract } from './useServiceContract';

jest.mock('./network', () => ({
	...jest.requireActual('./network'),
	getDeployedContract: jest.fn(),
}));

const GANACHE = '0x539';
const MAINNET = '0x1';

const createWallet = ({ accounts = [], chainId = GANACHE, knowsGanache = true }) => {
	const state = { accounts, chainId, knowsGanache };
	const listeners = {};
	const calls = [];
	const handlers = {
		eth_accounts: () => state.accounts,
		eth_chainId: () => state.chainId,
		eth_requestAccounts: () => {
			state.accounts = ['0xAAAA'];
			return state.accounts;
		},
		wallet_switchEthereumChain: ([{ chainId: next }]) => {
			if (!state.knowsGanache) {
				throw Object.assign(new Error('Unknown chain'), { code: 4902 });
			}
			state.chainId = next;
		},
		wallet_addEthereumChain: ([{ chainId: next }]) => {
			state.chainId = next;
		},
	};
	return {
		calls,
		state,
		emit: (event) => listeners[event]?.(),
		on: (event, handler) => {
			listeners[event] = handler;
		},
		removeListener: (event) => {
			delete listeners[event];
		},
		request: async ({ method, params }) => {
			calls.push(method);
			return handlers[method](params);
		},
	};
};

const Status = () => <p>status: {useServiceContract().status}</p>;

const renderWith = (wallet) => {
	window.ethereum = wallet;
	render(
		<ChakraProvider>
			<ServiceContractProvider>
				<Status />
				<WalletButton />
			</ServiceContractProvider>
		</ChakraProvider>
	);
};

beforeEach(() => getDeployedContract.mockResolvedValue({ methods: {} }));
afterEach(() => {
	delete window.ethereum;
});

test('reports a missing wallet', async () => {
	renderWith(undefined);
	expect(await screen.findByText('status: missing')).toBeInTheDocument();
});

test('opens the wallet popup only after clicking Connect', async () => {
	const wallet = createWallet({});
	renderWith(wallet);
	await screen.findByText('status: disconnected');
	expect(wallet.calls).not.toContain('eth_requestAccounts');

	fireEvent.click(screen.getByText('Connect Wallet'));

	expect(await screen.findByText('status: connected')).toBeInTheDocument();
});

test.each([true, false])(
	'switches to Ganache (already added to the wallet: %s)',
	async (knowsGanache) => {
		const wallet = createWallet({
			accounts: ['0xAAAA'],
			chainId: MAINNET,
			knowsGanache,
		});
		renderWith(wallet);
		await screen.findByText('status: wrongNetwork');

		fireEvent.click(screen.getByText('Switch to Ganache'));

		expect(await screen.findByText('status: connected')).toBeInTheDocument();
		expect(wallet.calls.includes('wallet_addEthereumChain')).toBe(!knowsGanache);
	}
);

test('follows account changes in the wallet', async () => {
	const wallet = createWallet({ accounts: ['0xAAAA'] });
	renderWith(wallet);
	await screen.findByText('status: connected');

	wallet.state.accounts = [];
	await act(async () => wallet.emit('accountsChanged'));

	await waitFor(() =>
		expect(screen.getByText('status: disconnected')).toBeInTheDocument()
	);
});
