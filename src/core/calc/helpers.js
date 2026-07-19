import { toCanonical } from "../units/convert.js";

export function readNumber(state, id, bucket = "inputs") {
	const raw = state?.[bucket]?.[id]
	if (raw === "" || raw === undefined || raw === null) return null
	const n = Number(raw)
	return Number.isFinite(n) ? n : null
}

export function readText(state, id, bucket = "inputs") {
	const raw = state?.[bucket]?.[id]
	if (raw === undefined || raw === null) return ""
	return String(raw)
}

export function readCanonical(state, id, family, defaultUnit, bucket = "inputs") {
	const n = readNumber(state, id, bucket)
	if (n === null) return null
	const selectedUnit = state?.units?.[id] || defaultUnit
	return toCanonical(family, n, selectedUnit)
}

export function isNonNegative(...vals) {
	return vals.every((v) => v === null || v >= 0)
}

export function applyWaste(value, wastePct) {
	return value * (1 + (wastePct || 0) / 100)
}

export function ceilPack(value, pack) {
	if (!Number.isFinite(value) || value < 0) return null
	if (!pack || pack <= 0) return Math.ceil(value)
	return Math.ceil(value / pack)
}