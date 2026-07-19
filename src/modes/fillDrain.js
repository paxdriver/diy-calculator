import { valid, missing, invalid } from "../core/calc/status.js"
import { readCanonical, readNumber } from "../core/calc/helpers.js"

export default {
	id: "fillDrain",
	label: "Fill / Drain / Transfer Time",
	description: "Compute transfer time from volume and flow with optional efficiency and quantity.",
	unitFamilies: ["volume", "flow", "time"],
	fields: [
		{ id: "volume", label: "Volume", kind: "input", unitFamily: "volume", defaultUnit: "gal_us", defaultValue: 0 },
		{ id: "flow", label: "Flow rate", kind: "input", unitFamily: "flow", defaultUnit: "gpm_us", defaultValue: 0 },
		{ id: "efficiencyPct", label: "Efficiency (%)", kind: "assumption", defaultValue: 100 },
		{ id: "quantity", label: "Quantity multiplier", kind: "assumption", defaultValue: 1 },

		{ id: "adjustedVolume", label: "Adjusted volume", kind: "output", unitFamily: "volume", defaultUnit: "gal_us", dependencies: ["volume", "quantity"] },
		{ id: "timeSec", label: "Time", kind: "output", unitFamily: "time", defaultUnit: "min", dependencies: ["volume", "flow"] },
		{ id: "timeFormatted", label: "Formatted time", kind: "output", dependencies: ["timeSec"] }
	],
	notes: [
		"Flow conversions are exact unit conversions.",
		"Real world fill time can vary with pump curve and head losses."
	],
	disclaimer: "Planning aid only.",
	calculate(state) {
		const results = {}

		const volume = readCanonical(state, "volume", "volume", "gal_us", "inputs")
		const flow = readCanonical(state, "flow", "flow", "gpm_us", "inputs")
		const effPct = readNumber(state, "efficiencyPct", "assumptions")
		const qty = readNumber(state, "quantity", "assumptions")

		if ((volume !== null && volume < 0) || (flow !== null && flow < 0)) {
			return { results: { timeSec: invalid("Volume and flow must be non-negative") } }
		}

		if (volume === null) results.adjustedVolume = missing(["volume"])
		else {
			const totalVol = volume * (qty && qty > 0 ? qty : 1)
			results.adjustedVolume = valid(totalVol, "m3")
		}

		if (volume === null || flow === null || flow <= 0) {
			results.timeSec = missing(["volume", "flow"], "Needs positive volume and flow rate")
			results.timeFormatted = missing(["timeSec"])
			return { results }
		}

		const efficiency = effPct && effPct > 0 ? effPct / 100 : 1
		const effectiveFlow = flow * efficiency
		if (effectiveFlow <= 0) {
			results.timeSec = invalid("Effective flow must be > 0")
			results.timeFormatted = missing(["timeSec"])
			return { results }
		}

		const totalVolume = volume * (qty && qty > 0 ? qty : 1)
		const tSec = totalVolume / effectiveFlow

		let formatted = ""
		if (tSec < 60) formatted = `${tSec.toFixed(1)} sec`
		else if (tSec < 3600) formatted = `${Math.floor(tSec / 60)} min ${Math.round(tSec % 60)} sec`
		else formatted = `${Math.floor(tSec / 3600)} hr ${Math.floor((tSec % 3600) / 60)} min`

		results.timeSec = valid(tSec, "s")
		results.timeFormatted = valid(formatted, null)

		return { results, summary: `Estimated transfer time: ${formatted}` }
	}
}