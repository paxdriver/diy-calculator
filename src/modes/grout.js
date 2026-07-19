import { valid, missing } from "../core/calc/status.js"
import { readCanonical, readNumber } from "../core/calc/helpers.js"

export default {
	id: "grout",
	label: "Grout Estimator",
	description: "Approximate grout quantity using tile geometry and joint dimensions.",
	unitFamilies: ["length", "area", "volume"],
	fields: [
		{ id: "roomLength", label: "Room length", kind: "input", unitFamily: "length", defaultUnit: "ft" },
		{ id: "roomWidth", label: "Room width", kind: "input", unitFamily: "length", defaultUnit: "ft" },
		{ id: "directArea", label: "Direct area", kind: "input", unitFamily: "area", defaultUnit: "ft2" },

		{ id: "tileLength", label: "Tile length", kind: "input", unitFamily: "length", defaultUnit: "in" },
		{ id: "tileWidth", label: "Tile width", kind: "input", unitFamily: "length", defaultUnit: "in" },
		{ id: "jointWidth", label: "Joint width", kind: "assumption", unitFamily: "length", defaultUnit: "mm", defaultValue: 3 },
		{ id: "jointDepth", label: "Joint depth", kind: "assumption", unitFamily: "length", defaultUnit: "mm", defaultValue: 5 },
		{ id: "yieldPerBag", label: "Yield per bag", kind: "assumption", unitFamily: "volume", defaultUnit: "l", defaultValue: 6 },
		{ id: "wastePct", label: "Waste (%)", kind: "assumption", defaultValue: 10 },

		{ id: "area", label: "Area", kind: "output", unitFamily: "area", defaultUnit: "ft2", dependencies: ["directArea", "roomLength", "roomWidth"] },
		{ id: "jointVolume", label: "Joint volume", kind: "output", unitFamily: "volume", defaultUnit: "l", dependencies: ["area", "tileLength", "tileWidth", "jointWidth", "jointDepth"] },
		{ id: "bags", label: "Bags", kind: "output", dependencies: ["jointVolume", "yieldPerBag"] }
	],
	notes: ["Approximation method; manufacturer grout calculators may differ."],
	disclaimer: "Result is an estimate for planning only.",
	calculate(state) {
		const results = {}
		const L = readCanonical(state, "roomLength", "length", "ft", "inputs")
		const W = readCanonical(state, "roomWidth", "length", "ft", "inputs")
		const direct = readCanonical(state, "directArea", "area", "ft2", "inputs")
		const tL = readCanonical(state, "tileLength", "length", "in", "inputs")
		const tW = readCanonical(state, "tileWidth", "length", "in", "inputs")
		const jW = readCanonical(state, "jointWidth", "length", "mm", "assumptions")
		const jD = readCanonical(state, "jointDepth", "length", "mm", "assumptions")
		const yieldBag = readCanonical(state, "yieldPerBag", "volume", "l", "assumptions")
		const waste = readNumber(state, "wastePct", "assumptions") || 0

		const area = direct !== null ? direct : (L !== null && W !== null ? L * W : null)

		if (area === null) {
			results.area = missing(["directArea", "roomLength", "roomWidth"])
			results.jointVolume = missing(["area", "tileLength", "tileWidth", "jointWidth", "jointDepth"])
			results.bags = missing(["jointVolume", "yieldPerBag"])
			return { results }
		}
		results.area = valid(area, "m2")

		if ([tL, tW, jW, jD].some((v) => v === null || v <= 0)) {
			results.jointVolume = missing(["tileLength", "tileWidth", "jointWidth", "jointDepth"])
			results.bags = missing(["jointVolume", "yieldPerBag"])
			return { results }
		}

		const jointLengthPerArea = (1 / tL) + (1 / tW)
		const volume = area * jointLengthPerArea * jW * jD
		const adjusted = volume * (1 + waste / 100)
		results.jointVolume = valid(adjusted, "m3", { confidence: "estimated" })

		if (!yieldBag || yieldBag <= 0) results.bags = missing(["yieldPerBag"])
		else results.bags = valid(Math.ceil(adjusted / yieldBag), null, { confidence: "estimated" })

		return { results }
	}
}