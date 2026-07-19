import { valid, missing } from "../core/calc/status.js"
import { readCanonical, readText } from "../core/calc/helpers.js"

const insulationFactors = { poor: 1.3, average: 1, good: 0.8 }
const leakageFactors = { leaky: 1.25, average: 1, tight: 0.85 }

export default {
	id: "heaterRough",
	label: "Heater Rough Sizing",
	description: "Heuristic heating range from envelope quality, leakage, and temperature difference.",
	unitFamilies: ["length", "area", "temperature", "power", "heatRate"],
	fields: [
		{ id: "roomLength", label: "Room length", kind: "input", unitFamily: "length", defaultUnit: "ft" },
		{ id: "roomWidth", label: "Room width", kind: "input", unitFamily: "length", defaultUnit: "ft" },
		{ id: "ceilingHeight", label: "Ceiling height", kind: "input", unitFamily: "length", defaultUnit: "ft", defaultValue: 8 },

		{ id: "insideTemp", label: "Indoor target", kind: "input", unitFamily: "temperature", defaultUnit: "f", defaultValue: 70 },
		{ id: "outsideTemp", label: "Outdoor temp", kind: "input", unitFamily: "temperature", defaultUnit: "f", defaultValue: 30 },

		{
		id: "insulation", label: "Insulation", kind: "assumption", inputType: "select", defaultValue: "average",
		options: [{ value: "poor", label: "Poor" }, { value: "average", label: "Average" }, { value: "good", label: "Good" }]
		},
		{
		id: "leakage", label: "Leakage", kind: "assumption", inputType: "select", defaultValue: "average",
		options: [{ value: "leaky", label: "Leaky" }, { value: "average", label: "Average" }, { value: "tight", label: "Tight" }]
		},

		{ id: "heatMin", label: "Heating range min", kind: "output", unitFamily: "power", defaultUnit: "kw", dependencies: ["roomLength", "roomWidth", "ceilingHeight", "insideTemp", "outsideTemp", "insulation", "leakage"] },
		{ id: "heatMax", label: "Heating range max", kind: "output", unitFamily: "power", defaultUnit: "kw", dependencies: ["heatMin"] }
	],
	notes: ["Rough estimate only. Not suitable for combustion appliance or code sizing decisions."],
	disclaimer: "Use as preliminary planning guidance only.",
	calculate(state) {
		const results = {}
		const L = readCanonical(state, "roomLength", "length", "ft", "inputs")
		const W = readCanonical(state, "roomWidth", "length", "ft", "inputs")
		const H = readCanonical(state, "ceilingHeight", "length", "ft", "inputs")
		const insideC = readCanonical(state, "insideTemp", "temperature", "f", "inputs")
		const outsideC = readCanonical(state, "outsideTemp", "temperature", "f", "inputs")
		const ins = readText(state, "insulation", "assumptions") || "average"
		const leakage = readText(state, "leakage", "assumptions") || "average"

		if ([L, W, H, insideC, outsideC].some((v) => v === null)) {
			results.heatMin = missing(["roomLength", "roomWidth", "ceilingHeight", "insideTemp", "outsideTemp"])
			results.heatMax = missing(["roomLength", "roomWidth", "ceilingHeight", "insideTemp", "outsideTemp"])
			return { results }
		}

		const volume = L * W * H
		const deltaT = Math.max(0, insideC - outsideC)

		let watts = volume * deltaT * 0.7
		watts *= insulationFactors[ins] || 1
		watts *= leakageFactors[leakage] || 1

		results.heatMin = valid(watts * 0.85, "w", { confidence: "heuristic" })
		results.heatMax = valid(watts * 1.15, "w", { confidence: "heuristic" })

		return { results, summary: "Rough estimate only." }
	}
}