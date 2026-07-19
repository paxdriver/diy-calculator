import { valid, missing } from "../core/calc/status.js"
import { readCanonical, readText } from "../core/calc/helpers.js"
import { fromCanonical } from "../core/units/convert.js"

const dampFactors = {
	slight: 0.8,
	moderate: 1.0,
	heavy: 1.3,
	very_wet: 1.6
}

export default {
	id: "dehumidifier",
	label: "Dehumidifier Sizing Helper",
	description: "Estimate rough moisture removal capacity (pints/day or liters/day).",
	unitFamilies: ["length", "area", "humidityCapacity"],
	fields: [
		{ id: "roomLength", label: "Room length", kind: "input", unitFamily: "length", defaultUnit: "ft" },
		{ id: "roomWidth", label: "Room width", kind: "input", unitFamily: "length", defaultUnit: "ft" },
		{ id: "directArea", label: "Direct area", kind: "input", unitFamily: "area", defaultUnit: "ft2" },

		{
		id: "dampness",
		label: "Dampness severity",
		kind: "assumption",
		inputType: "select",
		defaultValue: "moderate",
		options: [
			{ value: "slight", label: "Slightly damp" },
			{ value: "moderate", label: "Moderately damp" },
			{ value: "heavy", label: "Very damp" },
			{ value: "very_wet", label: "Wet" }
		]
		},

		{ id: "capMin", label: "Capacity range min", kind: "output", unitFamily: "humidityCapacity", defaultUnit: "pint_day", dependencies: ["directArea", "roomLength", "roomWidth", "dampness"] },
		{ id: "capMax", label: "Capacity range max", kind: "output", unitFamily: "humidityCapacity", defaultUnit: "pint_day", dependencies: ["capMin"] }
	],
	notes: ["Capacity recommendation is a rough helper and depends strongly on actual moisture load."],
	disclaimer: "Use as rough guidance, not a full moisture diagnostics tool.",
	calculate(state) {
		const results = {}
		const L = readCanonical(state, "roomLength", "length", "ft", "inputs")
		const W = readCanonical(state, "roomWidth", "length", "ft", "inputs")
		const direct = readCanonical(state, "directArea", "area", "ft2", "inputs")
		const damp = readText(state, "dampness", "assumptions") || "moderate"

		const areaM2 = direct !== null ? direct : (L !== null && W !== null ? L * W : null)

		if (areaM2 === null) {
			results.capMin = missing(["directArea", "roomLength", "roomWidth"])
			results.capMax = missing(["directArea", "roomLength", "roomWidth"])
			return { results }
		}

		const areaFt2 = fromCanonical("area", areaM2, "ft2")
		let pints = areaFt2 / 50
		pints *= dampFactors[damp] || 1

		const lDay = pints * 0.473176473
		results.capMin = valid(lDay * 0.85, "l_day", { confidence: "heuristic" })
		results.capMax = valid(lDay * 1.2, "l_day", { confidence: "heuristic" })

		return { results, summary: "Rough estimate only." }
	}
}