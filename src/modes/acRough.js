	import { valid, missing } from "../core/calc/status.js"
	import { readCanonical, readNumber, readText } from "../core/calc/helpers.js"
	import { fromCanonical } from "../core/units/convert.js"

	const factors = {
		insulation: { poor: 1.25, average: 1, good: 0.85 },
		sun: { low: 0.9, medium: 1, high: 1.15 },
		climate: { mild: 0.9, moderate: 1, hot: 1.2 }
	}

	export default {
	id: "acRough",
	label: "AC Rough Sizing",
	description: "Heuristic cooling range based on area, height, envelope, and exposure assumptions.",
	unitFamilies: ["length", "area", "heatRate", "power"],
	fields: [
		{ id: "roomLength", label: "Room length", kind: "input", unitFamily: "length", defaultUnit: "ft" },
		{ id: "roomWidth", label: "Room width", kind: "input", unitFamily: "length", defaultUnit: "ft" },
		{ id: "directArea", label: "Direct area", kind: "input", unitFamily: "area", defaultUnit: "ft2" },
		{ id: "ceilingHeight", label: "Ceiling height", kind: "input", unitFamily: "length", defaultUnit: "ft", defaultValue: 8 },
		{ id: "occupancy", label: "Occupancy", kind: "assumption", defaultValue: 2 },

		{
		id: "insulation", label: "Insulation quality", kind: "assumption", inputType: "select", defaultValue: "average",
		options: [{ value: "poor", label: "Poor" }, { value: "average", label: "Average" }, { value: "good", label: "Good" }]
		},
		{
		id: "sun", label: "Sun exposure", kind: "assumption", inputType: "select", defaultValue: "medium",
		options: [{ value: "low", label: "Low" }, { value: "medium", label: "Medium" }, { value: "high", label: "High" }]
		},
		{
		id: "climate", label: "Climate severity", kind: "assumption", inputType: "select", defaultValue: "moderate",
		options: [{ value: "mild", label: "Mild" }, { value: "moderate", label: "Moderate" }, { value: "hot", label: "Hot" }]
		},

		{ id: "btuMin", label: "Cooling range min", kind: "output", unitFamily: "heatRate", defaultUnit: "btu_h", dependencies: ["directArea", "roomLength", "roomWidth", "ceilingHeight", "insulation", "sun", "climate", "occupancy"] },
		{ id: "btuMax", label: "Cooling range max", kind: "output", unitFamily: "heatRate", defaultUnit: "btu_h", dependencies: ["btuMin"] }
	],
	notes: ["Rough estimate only. Not a substitute for Manual J or professional design."],
	disclaimer: "Always treat these values as preliminary sizing guidance.",
	calculate(state) {
		const results = {}
		const L = readCanonical(state, "roomLength", "length", "ft", "inputs")
		const W = readCanonical(state, "roomWidth", "length", "ft", "inputs")
		const direct = readCanonical(state, "directArea", "area", "ft2", "inputs")
		const H = readCanonical(state, "ceilingHeight", "length", "ft", "inputs")
		const occ = readNumber(state, "occupancy", "assumptions") || 0
		const ins = readText(state, "insulation", "assumptions") || "average"
		const sun = readText(state, "sun", "assumptions") || "medium"
		const climate = readText(state, "climate", "assumptions") || "moderate"

		const areaM2 = direct !== null ? direct : (L !== null && W !== null ? L * W : null)
		if (areaM2 === null) {
			results.btuMin = missing(["directArea", "roomLength", "roomWidth"])
			results.btuMax = missing(["directArea", "roomLength", "roomWidth"])
			return { results }
		}

		const areaFt2 = fromCanonical("area", areaM2, "ft2")
		const heightFt = H !== null ? fromCanonical("length", H, "ft") : 8

		let baseBtu = areaFt2 * 20
		baseBtu *= (heightFt / 8)
		baseBtu *= factors.insulation[ins] || 1
		baseBtu *= factors.sun[sun] || 1
		baseBtu *= factors.climate[climate] || 1
		if (occ > 2) baseBtu += (occ - 2) * 600

		const min = baseBtu * 0.9
		const max = baseBtu * 1.15

		const minW = min * 0.29307107
		const maxW = max * 0.29307107

		results.btuMin = valid(minW, "w", { confidence: "heuristic" })
		results.btuMax = valid(maxW, "w", { confidence: "heuristic" })

		return { results, summary: "Rough estimate only." }
	}
}