import { valid, missing, invalid } from "../core/calc/status.js"
import { readCanonical } from "../core/calc/helpers.js"

export default {
	id: "pipeHelper",
	label: "Pipe Flow / Velocity / Pressure-Loss",
	description: "Water-only helper for flow conversions, velocity, target diameter, and simplified pressure loss.",
	unitFamilies: ["flow", "length", "velocity", "pressure"],
	fields: [
		{ id: "flow", label: "Flow rate", kind: "input", unitFamily: "flow", defaultUnit: "gpm_us" },
		{ id: "diameter", label: "Pipe inside diameter", kind: "input", unitFamily: "length", defaultUnit: "in" },
		{ id: "length", label: "Pipe length", kind: "input", unitFamily: "length", defaultUnit: "ft" },
		{ id: "targetVelocity", label: "Target velocity", kind: "input", unitFamily: "velocity", defaultUnit: "ft_s" },

		{ id: "velocity", label: "Velocity from flow+diameter", kind: "output", unitFamily: "velocity", defaultUnit: "ft_s", dependencies: ["flow", "diameter"] },
		{ id: "diameterFromTarget", label: "Diameter from flow+target velocity", kind: "output", unitFamily: "length", defaultUnit: "in", dependencies: ["flow", "targetVelocity"] },
		{ id: "pressureLoss", label: "Pressure loss (simplified)", kind: "output", unitFamily: "pressure", defaultUnit: "psi", dependencies: ["flow", "diameter", "length"] }
	],
	notes: [
		"Water-only assumption in v1.",
		"Pressure-loss result is simplified Darcy-Weisbach with fixed friction factor."
	],
	disclaimer: "Does not fully model fittings, valves, aging, or elevation.",
	calculate(state) {
		const results = {}
		const Q = readCanonical(state, "flow", "flow", "gpm_us", "inputs")
		const D = readCanonical(state, "diameter", "length", "in", "inputs")
		const L = readCanonical(state, "length", "length", "ft", "inputs")
		const vTarget = readCanonical(state, "targetVelocity", "velocity", "ft_s", "inputs")

		if (Q !== null && D !== null) {
			if (D <= 0) results.velocity = invalid("Diameter must be positive")
			else {
				const A = Math.PI * D * D / 4
				const v = Q / A
				results.velocity = valid(v, "m_s")
			}
		}
		else {
			results.velocity = missing(["flow", "diameter"])
		}

		if (Q !== null && vTarget !== null && vTarget > 0) {
			const d = Math.sqrt((4 * Q) / (Math.PI * vTarget))
			results.diameterFromTarget = valid(d, "m")
		}
		else {
			results.diameterFromTarget = missing(["flow", "targetVelocity"])
		}

		if (Q !== null && D !== null && L !== null && D > 0) {
			const A = Math.PI * D * D / 4
			const v = Q / A
			const rho = 1000
			const f = 0.02
			const dp = f * (L / D) * (rho * v * v / 2)
			results.pressureLoss = valid(dp, "pa", { confidence: "estimated" })
		}
		else {
			results.pressureLoss = missing(["flow", "diameter", "length"])
		}

		return { results }
	}
}