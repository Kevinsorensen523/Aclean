import { extendTheme } from '@chakra-ui/react';

const field = {
	bg: 'aclean.950',
	borderColor: 'aclean.600',
	_hover: { borderColor: 'aclean.500' },
	_placeholder: { color: 'whiteAlpha.600' },
};

const Theme = extendTheme({
	styles: {
		global: { body: { bg: 'aclean.950', color: 'white' } },
	},
	components: {
		Card: {
			baseStyle: {
				container: {
					bg: 'aclean.900',
					color: 'white',
					borderWidth: '1px',
					borderColor: 'aclean.800',
					borderRadius: 'xl',
					boxShadow: 'none',
				},
			},
		},
		Button: {
			variants: {
				primary: {
					bg: 'white',
					color: 'aclean.800',
					_hover: { bg: 'aclean.100', _disabled: { bg: 'white' } },
				},
				secondary: {
					color: 'white',
					borderWidth: '1px',
					borderColor: 'aclean.500',
					_hover: { bg: 'aclean.800' },
				},
				danger: {
					color: 'red.200',
					borderWidth: '1px',
					borderColor: 'red.300',
					_hover: { bg: 'whiteAlpha.200' },
				},
			},
		},
		Input: { variants: { outline: { field } } },
		Select: { variants: { outline: { field } } },
		Textarea: { variants: { outline: field } },
	},
	fonts: {
		heading: `'Gentium Book Plus', serif`,
		body: `'Inter', sans-serif`,
	},
	colors: {
		aclean: {
			50: '#DBFFFA',
			100: '#BDFFF5',
			200: '#75FFEA',
			300: '#33FFE0',
			400: '#00EBC7',
			500: '#00A991',
			600: '#008571',
			700: '#006657',
			800: '#004238',
			900: '#00241E',
			950: '#000F0D',
		},
	},
});

export default Theme;
