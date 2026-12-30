export const MAX_TERMS = 60;

export function computePerDieProbabilities(danger: number, tolerance: number) {
	let successOnly = 0;
	let rerollOnly = 0;
	let both = 0;

	for (let v = 1; v <= 10; v++) {
		const isSuccess = v <= danger;
		const isReroll = v >= tolerance;
		if (isSuccess && isReroll) {
			both++;
		} else if (isSuccess) {
			successOnly++;
		} else if (isReroll) {
			rerollOnly++;
		}
	}

	return {
		p_s: successOnly / 10,
		p_r: rerollOnly / 10,
		p_sr: both / 10,
		p_n: (10 - successOnly - rerollOnly - both) / 10,
	};
}

const MAX_DYNAMIC_TERMS = 2000;

export function singleDieDist(
	danger: number,
	tolerance: number,
	maxTerms: number = MAX_TERMS,
): number[] {
	const { p_s, p_r, p_sr, p_n } = computePerDieProbabilities(danger, tolerance);
	const dist = Array.from<number>({ length: maxTerms }).fill(0);
	const denom = 1 - p_r;
	if (denom <= 0) {
		return dist;
	}

	dist[0] = p_n / denom;

	if (p_sr === 0) {
		if (maxTerms > 1) {
			dist[1] = p_s / denom;
		}
	} else {
		const alpha = p_sr / denom;
		const coeff = (p_n * alpha + p_s) / denom;
		let alphaPow = 1;
		for (let m = 1; m < maxTerms; m++) {
			dist[m] = alphaPow * coeff;
			alphaPow *= alpha;
			if (alphaPow < 1e-12) {
				break;
			}
		}
	}

	return dist;
}

export function polyMultiply(a: number[], b: number[], maxTerms: number = MAX_TERMS): number[] {
	const len = Math.min(a.length + b.length - 1, maxTerms);
	const result = Array.from<number>({ length: len }).fill(0);
	for (let i = 0; i < a.length; i++) {
		if (a[i] === 0) {
			continue;
		}
		for (let j = 0; j < b.length && i + j < maxTerms; j++) {
			result[i + j] += a[i] * b[j];
		}
	}
	return result;
}

export function polyPow(a: number[], n: number, maxTerms: number = MAX_TERMS): number[] {
	const exp = Number.isFinite(n) ? Math.floor(n) : 0;
	if (exp <= 0) {
		return [1];
	}
	if (exp === 1) {
		return a;
	}
	const half = polyPow(a, Math.floor(exp / 2), maxTerms);
	const squared = polyMultiply(half, half, maxTerms);
	return exp % 2 === 0 ? squared : polyMultiply(squared, a, maxTerms);
}

export function calcDistribution(erosionLevel: number, tolerance: number, danger: number) {
	const safeErosion = Number.isFinite(erosionLevel) ? Math.max(0, erosionLevel) : 0;
	const numDice = Math.floor(safeErosion / 5) + 1;
	const { p_s, p_r, p_sr } = computePerDieProbabilities(danger, tolerance);
	const stopProb = 1 - p_r - p_sr;

	let expectedValue: number;
	let maxTerms = MAX_TERMS;

	if (stopProb > 0) {
		const singleMean = (p_s + p_sr) / stopProb;
		expectedValue = numDice * singleMean;
		if (p_sr === 0) {
			maxTerms = Math.min(MAX_DYNAMIC_TERMS, Math.max(MAX_TERMS, numDice + 1));
		} else {
			const alpha = p_sr / (1 - p_r);
			const totalStd = Math.sqrt((numDice * singleMean) / (1 - alpha));
			maxTerms = Math.min(
				MAX_DYNAMIC_TERMS,
				Math.max(MAX_TERMS, Math.ceil(expectedValue + 6 * totalStd) + 1),
			);
		}
	} else {
		expectedValue = p_s + p_sr === 0 ? 0 : Number.POSITIVE_INFINITY;
	}

	const singleDist = singleDieDist(danger, tolerance, maxTerms);
	const totalDist = polyPow(singleDist, numDice, maxTerms);

	return { dist: totalDist, numDice, expectedValue };
}
