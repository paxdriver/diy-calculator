import { valid, missing, invalid } from "../core/calc/status.js"
import { readCanonical, readNumber, applyWaste } from "../core/calc/helpers.js"

export default {
	id: "concrete",
	label: "Concrete Estimator",
	description: "Estimate concrete volume and bags for slab, cylinder/pier, and trench footing.",
	unitFamilies: ["length", "volume"],
	submodes: [
		{ id: "slab", label: "Slab / Pad" },
		{ id: "cylinder", label: "Cylindrical Hole / Pier" },
		{ id: "trench", label: "Trench Footing" }
	],
	fields: [
		{ id: "length", label: "Length", kind: "input", unitFamily: "length", defaultUnit: "ft", submodes: ["slab", "trench"] },
		{ id: "width", label: "Width", kind: "input", unitFamily: "length", defaultUnit: "ft", submodes: ["slab", "trench"] },
		{ id: "thickness", label: "Thickness / Depth", kind: "input", unitFamily: "length", defaultUnit: "in", submodes: ["slab", "trench"] },

		{ id: "diameter", label: "Diameter", kind: "input", unitFamily: "length", defaultUnit: "in", submodes: ["cylinder"] },
		{ id: "height", label: "Height / Depth", kind: "input", unitFamily: "length", defaultUnit: "ft", submodes: ["cylinder"] },
		{ id: "quantity", label: "Quantity", kind: "assumption", defaultValue: 1, submodes: ["cylinder"] },

		{ id: "wastePct", label: "Waste (%)", kind: "assumption", defaultValue: 10 },
		{ id: "bagYield", label: "Bag yield", kind: "assumption", unitFamily: "volume", defaultUnit: "ft3", defaultValue: 0.6 },

		{ id: "volume", label: "Concrete volume", kind: "output", unitFamily: "volume", defaultUnit: "yd3", dependencies: ["length", "width", "thickness", "diameter", "height"] },
		{ id: "adjustedVolume", label: "Waste-adjusted volume", kind: "output", unitFamily: "volume", defaultUnit: "yd3", dependencies: ["volume", "wastePct"] },
		{ id: "bags", label: "Bags needed", kind: "output", dependencies: ["adjustedVolume", "bagYield"] }
	],
	notes: [
		"Excavation irregularity can increase required volume.",
		"Do not exceed manufacturer water recommendations."
	],
	disclaimer: "Local code and frost depth requirements are not modeled.",
	calculate(state) {
		const results = {}
		const sub = state.submode || "slab"
		const waste = readNumber(state, "wastePct", "assumptions") || 0
		const bagYield = readCanonical(state, "bagYield", "volume", "ft3", "assumptions")

		let volume = null

		if (sub === "slab" || sub === "trench") {
			const L = readCanonical(state, "length", "length", "ft", "inputs")
			const W = readCanonical(state, "width", "length", "ft", "inputs")
			const T = readCanonical(state, "thickness", "length", "in", "inputs")

			if (L === null || W === null || T === null) {
				results.volume = missing(["length", "width", "thickness"])
			} 
			else if (L < 0 || W < 0 || T < 0) {
				results.volume = invalid("Dimensions must be non-negative")
			} 
			else {
				volume = L * W * T
				results.volume = valid(volume, "m3")
			}
		}

		if (sub === "cylinder") {
			const D = readCanonical(state, "diameter", "length", "in", "inputs")
			const H = readCanonical(state, "height", "length", "ft", "inputs")
			const Q = readNumber(state, "quantity", "assumptions") || 1

			if (D === null || H === null) {
				results.volume = missing(["diameter", "height"])
			} 
			else if (D < 0 || H < 0 || Q < 0) {
				results.volume = invalid("Dimensions and quantity must be non-negative")
			} 
			else {
				const each = Math.PI * Math.pow(D / 2, 2) * H
				volume = each * Q
				results.volume = valid(volume, "m3")
			}
		}

		if (volume === null) {
			results.adjustedVolume = missing(["volume"])
			results.bags = missing(["adjustedVolume", "bagYield"])
			return { results }
		}

		const adjusted = applyWaste(volume, waste)
		results.adjustedVolume = valid(adjusted, "m3")

		if (!bagYield || bagYield <= 0) {
			results.bags = missing(["bagYield"], "Needs positive bag yield")
		} 
		else {
			results.bags = valid(Math.ceil(adjusted / bagYield), null)
		}

		return { results }
	}
}