import { valid, missing } from "../core/calc/status.js"
import { readCanonical, readNumber } from "../core/calc/helpers.js"

export default {
	id: "insulation",
	label: "Insulation Estimator",
	description: "Estimate package counts from area coverage and optional R assumptions.",
	unitFamilies: ["length", "area"],
	fields: [
		{ id: "roomLength", label: "Length", kind: "input", unitFamily: "length", defaultUnit: "ft" },
		{ id: "roomWidth", label: "Width", kind: "input", unitFamily: "length", defaultUnit: "ft" },
		{ id: "directArea", label: "Direct area", kind: "input", unitFamily: "area", defaultUnit: "ft2" },

		{ id: "packageCoverage", label: "Package coverage", kind: "assumption", unitFamily: "area", defaultUnit: "ft2", defaultValue: 40 },
		{ id: "wastePct", label: "Waste (%)", kind: "assumption", defaultValue: 8 },
		{ id: "thickness", label: "Installed thickness", kind: "assumption", unitFamily: "length", defaultUnit: "in", defaultValue: 3.5 },
		{ id: "rPerInch", label: "R per inch", kind: "assumption", defaultValue: 3.2 },

		{ id: "area", label: "Area", kind: "output", unitFamily: "area", defaultUnit: "ft2", dependencies: ["directArea", "roomLength", "roomWidth"] },
		{ id: "adjustedArea", label: "Adjusted area", kind: "output", unitFamily: "area", defaultUnit: "ft2", dependencies: ["area", "wastePct"] },
		{ id: "packages", label: "Packages", kind: "output", dependencies: ["adjustedArea", "packageCoverage"] },
		{ id: "achievedR", label: "Approx achieved R", kind: "output", dependencies: ["thickness", "rPerInch"] }
	],
	notes: ["Quantity planning only; not whole-building heat-loss modeling."],
	disclaimer: "Verify product-specific coverage and compression effects.",
	calculate(state) {
		const results = {}
		const L = readCanonical(state, "roomLength", "length", "ft", "inputs")
		const W = readCanonical(state, "roomWidth", "length", "ft", "inputs")
		const direct = readCanonical(state, "directArea", "area", "ft2", "inputs")
		const pkgCov = readCanonical(state, "packageCoverage", "area", "ft2", "assumptions")
		const waste = readNumber(state, "wastePct", "assumptions") || 0
		const thicknessM = readCanonical(state, "thickness", "length", "in", "assumptions")
		const rPerIn = readNumber(state, "rPerInch", "assumptions")

		const area = direct !== null ? direct : (L !== null && W !== null ? L * W : null)

		if (area === null) {
			results.area = missing(["directArea", "roomLength", "roomWidth"])
			results.adjustedArea = missing(["area"])
			results.packages = missing(["adjustedArea", "packageCoverage"])
			results.achievedR = missing(["thickness", "rPerInch"])
			return { results }
		}

		const adj = area * (1 + waste / 100)
		results.area = valid(area, "m2")
		results.adjustedArea = valid(adj, "m2")

		if (!pkgCov || pkgCov <= 0) results.packages = missing(["packageCoverage"])
		else results.packages = valid(Math.ceil(adj / pkgCov), null)

		if (thicknessM !== null && rPerIn !== null) {
			const inches = thicknessM / 0.0254
			results.achievedR = valid(inches * rPerIn, null, { confidence: "estimated" })
		}
		else results.achievedR = missing(["thickness", "rPerInch"])

		return { results }
	}
	};