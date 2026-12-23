const DEFAULT_IMAGE = '/images/cleaning.svg';

const CATEGORY_IMAGES = {
	'AC Cleaning': DEFAULT_IMAGE,
	'AC Repair': '/images/repair.svg',
	'AC Installation': '/images/installation.svg',
	'Refrigerant Refill': '/images/refill.svg',
};

export const CATEGORIES = Object.keys(CATEGORY_IMAGES);

export const getCategoryImage = (category) =>
	CATEGORY_IMAGES[category] ?? DEFAULT_IMAGE;
