import { valid, missing, invalid } from "../core/calc/status.js"
import { readCanonical, readNumber, readText } from "../core/calc/helpers.js"

const layoutWaste = {
	corner: 10,
	centered: 15,
	diagonal: 20
}

export default {
	id: "tile",
	label: "Tile Estimator",
	description: "Estimate tile count and boxes from room area, tile dimensions, grout, and waste.",
	unitFamilies: ["length", "area"],
	fields: [
		{ id: "roomLength", label: "Room length", kind: "input", unitFamily: "length", defaultUnit: "ft" },
		{ id: "roomWidth", label: "Room width", kind: "input", unitFamily: "length", defaultUnit: "ft" },
		{ id: "directArea", label: "Direct area", kind: "input", unitFamily: "area", defaultUnit: "ft2" },

		{ id: "tileLength", label: "Tile length", kind: "input", unitFamily: "length", defaultUnit: "in" },
		{ id: "tileWidth", label: "Tile width", kind: "input", unitFamily: "length", defaultUnit: "in" },
		{ id: "groutWidth", label: "Grout width", kind: "assumption", unitFamily: "length", defaultUnit: "mm", defaultValue: 3 },

		{
		id: "layoutStyle",
		label: "Layout style",
		kind: "assumption",
		inputType: "select",
		defaultValue: "corner",
		options: [
			{ value: "corner", label: "Corner start" },
			{ value: "centered", label: "Centered" },
			{ value: "diagonal", label: "Diagonal" }
		]
		},
		{ id: "wastePct", label: "Waste (%)", kind: "assumption", defaultValue: 10 },
		{ id: "piecesPerBox", label: "Pieces per box", kind: "assumption", defaultValue: 0 },

		{ id: "area", label: "Area", kind: "output", unitFamily: "area", defaultUnit: "ft2", dependencies: ["directArea", "roomLength", "roomWidth"] },
		{ id: "tileCount", label: "Tile count", kind: "output", dependencies: ["area", "tileLength", "tileWidth", "wastePct"] },
		{ id: "boxCount", label: "Box count", kind: "output", dependencies: ["tileCount", "piecesPerBox"] }
	],
	notes: ["Centered and diagonal layouts usually increase waste."],
	disclaimer: "Cut optimization is approximate in v1.",
	calculate(state) {
		const results = {}
		const L = readCanonical(state, "roomLength", "length", "ft", "inputs")
		const W = readCanonical(state, "roomWidth", "length", "ft", "inputs")
		const directArea = readCanonical(state, "directArea", "area", "ft2", "inputs")
		const tL = readCanonical(state, "tileLength", "length", "in", "inputs")
		const tW = readCanonical(state, "tileWidth", "length", "in", "inputs")
		const layout = readText(state, "layoutStyle", "assumptions") || "corner"
		const _grout = readCanonical(state, "groutWidth", "length", "mm", "assumptions")
		const wasteInput = readNumber(state, "wastePct", "assumptions")
		const piecesPerBox = readNumber(state, "piecesPerBox", "assumptions")

		let area = directArea
		if (area === null && L !== null && W !== null) area = L * W

		if (area === null) results.area = missing(["directArea", "roomLength", "roomWidth"])
		else if (area < 0) results.area = invalid("Area must be non-negative")
		else results.area = valid(area, "m2")

		if (area === null || tL === null || tW === null) {
			results.tileCount = missing(["area", "tileLength", "tileWidth"])
			results.boxCount = missing(["tileCount", "piecesPerBox"])
			return { results }
		}

		if (tL <= 0 || tW <= 0 || area < 0) {
			results.tileCount = invalid("Tile dimensions must be positive")
			results.boxCount = missing(["tileCount"])
			return { results }
		}

		const tileArea = tL * tW
		const base = area / tileArea
		const defaultWaste = layoutWaste[layout] || 10
		const waste = wasteInput === null ? defaultWaste : wasteInput
		const count = Math.ceil(base * (1 + waste / 100))

		results.tileCount = valid(count, null)

		if (piecesPerBox && piecesPerBox > 0) {
		results.boxCount = valid(Math.ceil(count / piecesPerBox), null)
		} else {
		results.boxCount = missing(["piecesPerBox"])
		}

		return { results }
	}
}