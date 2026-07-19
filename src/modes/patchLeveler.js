import { valid, missing } from "../core/calc/status.js"
import { readCanonical, readNumber } from "../core/calc/helpers.js"

export default {
	id: "patchLeveler",
	label: "Floor Patch / Self-Leveler",
	description: "Estimate fill volume and bags from area and average depth.",
	unitFamilies: ["length", "area", "volume"],
	fields: [
		{ id: "roomLength", label: "Length", kind: "input", unitFamily: "length", defaultUnit: "ft" },
		{ id: "roomWidth", label: "Width", kind: "input", unitFamily: "length", defaultUnit: "ft" },
		{ id: "directArea", label: "Direct area", kind: "input", unitFamily: "area", defaultUnit: "ft2" },

		{ id: "avgDepth", label: "Average depth", kind: "assumption", unitFamily: "length", defaultUnit: "mm", defaultValue: 6 },
		{ id: "yieldPerBag", label: "Yield per bag", kind: "assumption", unitFamily: "volume", defaultUnit: "l", defaultValue: 12 },
		{ id: "wastePct", label: "Waste (%)", kind: "assumption", defaultValue: 10 },

		{ id: "area", label: "Area", kind: "output", unitFamily: "area", defaultUnit: "ft2", dependencies: ["directArea", "roomLength", "roomWidth"] },
		{ id: "fillVolume", label: "Fill volume", kind: "output", unitFamily: "volume", defaultUnit: "l", dependencies: ["area", "avgDepth"] },
		{ id: "bags", label: "Bags", kind: "output", dependencies: ["fillVolume", "yieldPerBag"] }
	],
	notes: ["Do not overwater. Multiple lifts may be required at larger depths."],
	disclaimer: "Follow product instructions and substrate prep requirements.",
	calculate(state) {
		const results = {}
		const L = readCanonical(state, "roomLength", "length", "ft", "inputs")
		const W = readCanonical(state, "roomWidth", "length", "ft", "inputs")
		const direct = readCanonical(state, "directArea", "area", "ft2", "inputs")
		const depth = readCanonical(state, "avgDepth", "length", "mm", "assumptions")
		const yieldBag = readCanonical(state, "yieldPerBag", "volume", "l", "assumptions")
		const waste = readNumber(state, "wastePct", "assumptions") || 0

		const area = direct !== null ? direct : (L !== null && W !== null ? L * W : null)

		if (area === null) {
			results.area = missing(["directArea", "roomLength", "roomWidth"])
			results.fillVolume = missing(["area", "avgDepth"])
			results.bags = missing(["fillVolume", "yieldPerBag"])
			return { results }
		}

		results.area = valid(area, "m2")

		if (!depth || depth <= 0) {
			results.fillVolume = missing(["avgDepth"])
			results.bags = missing(["fillVolume", "yieldPerBag"])
			return { results }
		}

		const volume = area * depth
		const adjusted = volume * (1 + waste / 100)
		results.fillVolume = valid(adjusted, "m3")

		if (!yieldBag || yieldBag <= 0) results.bags = missing(["yieldPerBag"])
		else results.bags = valid(Math.ceil(adjusted / yieldBag), null)

		return { results }
	}
}