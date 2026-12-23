import { useCallback, useEffect, useRef, useState } from 'react';
import { useServiceContract } from './useServiceContract';

// `load(readContract)` must be stable: define it outside the component or
// wrap it in useCallback. `data` is null while loading.
export const useContractData = (load) => {
	const { readContract, readError } = useServiceContract();
	const [state, setState] = useState({ data: null, error: null });
	const latestLoad = useRef(null);

	const reload = useCallback(async () => {
		if (!readContract) return;
		const current = {};
		latestLoad.current = current;
		const finish = (result) => {
			if (latestLoad.current === current) setState(result);
		};
		try {
			finish({ data: await load(readContract), error: null });
		} catch (error) {
			finish({ data: null, error });
		}
	}, [load, readContract]);

	useEffect(() => {
		reload();
		return () => {
			latestLoad.current = null;
		};
	}, [reload]);

	return { data: state.data, error: readError ?? state.error, reload };
};
