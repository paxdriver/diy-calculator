import { valid, missing, invalid } from "../core/calc/status.js"
import { readCanonical, readNumber } from "../core/calc/helpers.js"

export default {
	id: "hardwood",
	label: "Hardwood Estimator",
	description: "Estimate cartons from area, waste, and carton coverage.",
	unitFamilies: ["length", "area"],
	fields: [
		{ id: "roomLength", label: "Room length", kind: "input", unitFamily: "length", defaultUnit: "ft" },
		{ id: "roomWidth", label: "Room width", kind: "input", unitFamily: "length", defaultUnit: "ft" },
		{ id: "directArea", label: "Direct area", kind: "input", unitFamily: "area", defaultUnit: "ft2" },
		{ id: "wastePct", label: "Waste (%)", kind: "assumption", defaultValue: 10 },
		{ id: "cartonCoverage", label: "Carton coverage", kind: "assumption", unitFamily: "area", defaultUnit: "ft2", defaultValue: 20 },

		{ id: "area", label: "Area", kind: "output", unitFamily: "area", defaultUnit: "ft2", dependencies: ["directArea", "roomLength", "roomWidth"] },
		{ id: "adjustedArea", label: "Adjusted area", kind: "output", unitFamily: "area", defaultUnit: "ft2", dependencies: ["area", "wastePct"] },
		{ id: "cartons", label: "Cartons", kind: "output", dependencies: ["adjustedArea", "cartonCoverage"] }
	],
	notes: [
		"Allow acclimation time per manufacturer guidance.",
		"Check subfloor and product moisture conditions before install."
	],
	disclaimer: "Material quantity planner only; does not replace install specifications.",
	calculate(state) {
		const L = readCanonical(state, "roomLength", "length", "ft", "inputs")
		const W = readCanonical(state, "roomWidth", "length", "ft", "inputs")
		const direct = readCanonical(state, "directArea", "area", "ft2", "inputs")
		const waste = readNumber(state, "wastePct", "assumptions") || 0
		const cov = readCanonical(state, "cartonCoverage", "area", "ft2", "assumptions")

		const results = {}
		const area = direct !== null ? direct : (L !== null && W !== null ? L * W : null)

		if (area === null) {
			results.area = missing(["directArea", "roomLength", "roomWidth"])
			results.adjustedArea = missing(["area"])
			results.cartons = missing(["adjustedArea", "cartonCoverage"])
			return { results }
		}

		if (area < 0) {
			results.area = invalid("Area must be non-negative")
			return { results }
		}

		const adj = area * (1 + waste / 100)
		results.area = valid(area, "m2")
		results.adjustedArea = valid(adj, "m2")

		if (!cov || cov <= 0) {
			results.cartons = missing(["cartonCoverage"], "Needs positive carton coverage")
		}
		else {
			results.cartons = valid(Math.ceil(adj / cov), null)
		}

		return { results }
	}
}