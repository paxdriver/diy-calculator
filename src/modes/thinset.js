import { valid, missing } from "../core/calc/status.js"
import { readCanonical, readNumber } from "../core/calc/helpers.js"

export default {
	id: "thinset",
	label: "Thinset / Mortar Estimator",
	description: "Estimate bags from area and coverage assumptions.",
	unitFamilies: ["length", "area"],
	fields: [
		{ id: "roomLength", label: "Length", kind: "input", unitFamily: "length", defaultUnit: "ft" },
		{ id: "roomWidth", label: "Width", kind: "input", unitFamily: "length", defaultUnit: "ft" },
		{ id: "directArea", label: "Direct area", kind: "input", unitFamily: "area", defaultUnit: "ft2" },

		{ id: "coveragePerBag", label: "Coverage per bag", kind: "assumption", unitFamily: "area", defaultUnit: "ft2", defaultValue: 60 },
		{ id: "wastePct", label: "Waste (%)", kind: "assumption", defaultValue: 10 },

		{ id: "area", label: "Area", kind: "output", unitFamily: "area", defaultUnit: "ft2", dependencies: ["directArea", "roomLength", "roomWidth"] },
		{ id: "bags", label: "Bags", kind: "output", dependencies: ["area", "coveragePerBag", "wastePct"] }
	],
	notes: ["Larger notch sizes and uneven substrate can increase material usage."],
	disclaimer: "Manufacturer instructions override generic assumptions.",
	calculate(state) {
		const results = {}
		const L = readCanonical(state, "roomLength", "length", "ft", "inputs")
		const W = readCanonical(state, "roomWidth", "length", "ft", "inputs")
		const direct = readCanonical(state, "directArea", "area", "ft2", "inputs")
		const coverage = readCanonical(state, "coveragePerBag", "area", "ft2", "assumptions")
		const waste = readNumber(state, "wastePct", "assumptions") || 0

		const area = direct !== null ? direct : (L !== null && W !== null ? L * W : null)
		if (area === null) {
			results.area = missing(["directArea", "roomLength", "roomWidth"])
			results.bags = missing(["area", "coveragePerBag"])
			return { results }
		}

		results.area = valid(area, "m2")
		if (!coverage || coverage <= 0) {
			results.bags = missing(["coveragePerBag"])
		} 
		else {
			const qty = Math.ceil((area / coverage) * (1 + waste / 100))
			results.bags = valid(qty, null, { confidence: "estimated" })
		}

		return { results }
	}
}