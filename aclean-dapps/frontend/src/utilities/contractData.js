/* global BigInt */
import Web3 from 'web3';

// Same order as the OrderStatus enum in ServiceContract.sol
export const ORDER_STATUS = {
	PENDING: 0,
	IN_PROGRESS: 1,
	COMPLETED: 2,
	CANCELLED: 3,
};

export const ORDER_STATUS_LABEL = {
	[ORDER_STATUS.PENDING]: { text: 'Pending', color: 'red' },
	[ORDER_STATUS.IN_PROGRESS]: { text: 'In Progress', color: 'orange' },
	[ORDER_STATUS.COMPLETED]: { text: 'Completed', color: 'green' },
	[ORDER_STATUS.CANCELLED]: { text: 'Cancelled', color: 'gray' },
};

const ETH_AMOUNT_PATTERN = /^\d+(\.\d{1,18})?$/;
const MS_PER_SECOND = 1000;

export const isSameAddress = (a, b) =>
	Boolean(a && b) && a.toLowerCase() === b.toLowerCase();

export const isImageUrl = (value) => /^https:\/\/\S+$/i.test(value);

export const formatEth = (wei) => `${Web3.utils.fromWei(wei, 'ether')} ETH`;

// Returns the amount in wei as a string, or null if it is not a valid price.
export const parseEthToWei = (amount) => {
	const trimmed = amount.trim();
	if (!ETH_AMOUNT_PATTERN.test(trimmed)) return null;
	const wei = Web3.utils.toWei(trimmed, 'ether');
	return BigInt(wei) > 0n ? wei : null;
};

// web3 returns every uint as a BigInt. Amounts stay as strings to keep precision.
export const toService = (raw) => ({
	id: Number(raw.id),
	logo: raw.logo,
	name: raw.name,
	category: raw.category,
	addressDetail: raw.addressDetail,
	phoneNumber: raw.phoneNumber,
	email: raw.email,
	cost: raw.cost.toString(),
	owner: raw.owner,
	isActive: raw.isActive,
});

export const toOrder = (raw) => ({
	id: Number(raw.id),
	user: raw.user,
	provider: raw.provider,
	serviceId: Number(raw.serviceId),
	price: raw.price.toString(),
	createdAt: new Date(Number(raw.createdAt) * MS_PER_SECOND),
	status: Number(raw.status),
});
