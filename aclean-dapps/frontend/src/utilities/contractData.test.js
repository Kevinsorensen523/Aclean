import {
	formatEth,
	isImageUrl,
	isSameAddress,
	parseEthToWei,
	toOrder,
} from './contractData';

test.each([
	['2', '2000000000000000000'],
	['0.01', '10000000000000000'],
	['0.000000000000000001', '1'],
])('converts %s ETH to wei', (eth, wei) => {
	expect(parseEthToWei(eth)).toBe(wei);
});

test.each(['', '0', '0.0', '-1', '1e3', 'abc', '1,5', '0.0000000000000000001'])(
	'rejects the price "%s"',
	(value) => {
		expect(parseEthToWei(value)).toBeNull();
	}
);

test('formats wei as ETH', () => {
	expect(formatEth('10000000000000000')).toBe('0.01 ETH');
});

test('compares addresses without case and never matches empty ones', () => {
	expect(isSameAddress('0xAB', '0xab')).toBe(true);
	expect(isSameAddress(null, null)).toBe(false);
});

test('only accepts https image links', () => {
	expect(isImageUrl('https://a.b/c.png')).toBe(true);
	expect(isImageUrl('C:\\fakepath\\logo.png')).toBe(false);
});

test('converts the BigInt values of an order', () => {
	const order = toOrder({
		id: 3n,
		user: '0x1',
		provider: '0x2',
		serviceId: 7n,
		price: 5n,
		createdAt: 60n,
		status: 1n,
	});

	expect(order).toEqual({
		id: 3,
		user: '0x1',
		provider: '0x2',
		serviceId: 7,
		price: '5',
		createdAt: new Date(60000),
		status: 1,
	});
});
