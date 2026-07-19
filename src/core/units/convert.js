import { CANONICAL_UNITS, UNIT_FAMILIES } from "./families.js"

const FACTORS = {
	length: { mm: 0.001, cm: 0.01, m: 1, in: 0.0254, ft: 0.3048, yd: 0.9144 },
	area: { cm2: 0.0001, m2: 1, in2: 0.00064516, ft2: 0.09290304, yd2: 0.83612736 },
	volume: { ml: 0.000001, l: 0.001, m3: 1, ft3: 0.028316846592, yd3: 0.764554857984, gal_us: 0.003785411784 },
	flow: { m3_s: 1, l_s: 0.001, l_min: 1 / 60000, gpm_us: 0.003785411784 / 60, ft3_s: 0.028316846592 },
	airflow: { m3_h: 1, m3_s: 3600, cfm: 1.69901082 },
	velocity: { m_s: 1, ft_s: 0.3048 },
	pressure: { pa: 1, kpa: 1000, bar: 100000, psi: 6894.757293168 },
	power: { w: 1, kw: 1000 },
	heatRate: { w: 1, btu_h: 0.29307107 },
	time: { s: 1, min: 60, h: 3600 },
	humidityCapacity: { l_day: 1, pint_day: 0.473176473 / 1.0 }
}

export function unitsForFamily(family) {
	return UNIT_FAMILIES[family] || []
}

export function canonicalUnit(family) {
	return CANONICAL_UNITS[family]
}

export function toCanonical(family, value, unit) {

	if (value === null || value === undefined || value === "") return null

	const n = Number(value)
	if (!Number.isFinite(n)) return null

	if (family === "temperature") {
		if (unit === "c") return n
		if (unit === "f") return (n - 32) * (5 / 9)
		return null
	}

	const f = FACTORS[family]?.[unit]
	if (!f) return null
	return n * f
}

export function fromCanonical(family, canonicalValue, unit) {
	if (canonicalValue === null || canonicalValue === undefined || canonicalValue === "") return null
	const n = Number(canonicalValue)
	if (!Number.isFinite(n)) return null

	if (family === "temperature") {
		if (unit === "c") return n
		if (unit === "f") return n * (9 / 5) + 32
		return null
	}

	const f = FACTORS[family]?.[unit]
	if (!f) return null
	return n / f
}

export function formatNumber(n, digits = 3) {
if (n === null || n === undefined || !Number.isFinite(n)) return ""
return Number(n).toLocaleString(undefined, { maximumFractionDigits: digits })
}