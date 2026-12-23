import { Box, Container, Flex, Link, Text } from '@chakra-ui/react';
import { NavLinks } from './NavLinks';
import { Wordmark } from './Wordmark';
import { getContractUrl } from '../utilities/network';

const SOURCE_URL = 'https://github.com/Kevinsorensen523/Aclean';

export const FooterBar = () => {
	const contractUrl = getContractUrl();

	return (
		<Box
			as="footer"
			bg="aclean.900"
			borderTop={'1px solid'}
			borderColor={'aclean.800'}>
			<Container
				maxW={'container.xl'}
				paddingY={8}>
				<Flex
					justifyContent={'space-between'}
					flexWrap={'wrap'}
					gap={6}>
					<Box>
						<Wordmark />
						<Text
							marginTop={2}
							fontSize={'sm'}
							color={'whiteAlpha.800'}>
							© {new Date().getFullYear()} AClean
						</Text>
					</Box>
					<Flex
						columnGap={6}
						rowGap={2}
						flexWrap={'wrap'}
						alignItems={'flex-start'}
						fontSize={'sm'}>
						<NavLinks />
						{contractUrl && (
							<Link
								href={contractUrl}
								paddingY={1}
								isExternal>
								Smart contract
							</Link>
						)}
						<Link
							href={SOURCE_URL}
							paddingY={1}
							isExternal>
							Source code
						</Link>
					</Flex>
				</Flex>
			</Container>
		</Box>
	);
};
