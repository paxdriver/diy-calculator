import registry from "../../modes/registry.js"

function buildDefaultState(mode) {
	const inputs = {}
	const assumptions = {}
	const units = {}

	(mode.fields || []).forEach((f) => {
		if (f.unitFamily && f.defaultUnit) units[f.id] = f.defaultUnit;
		if (f.kind === "input" && f.defaultValue !== undefined) inputs[f.id] = String(f.defaultValue);
		if (f.kind === "assumption" && f.defaultValue !== undefined) assumptions[f.id] = String(f.defaultValue);
	})

	return {
		inputs,
		assumptions,
		units,
		submode: mode.submodes?.[0]?.id || null,
		results: {},
		summary: ""
	}
}

function hasBadNumber(value) {
	return typeof value === "number" && (!Number.isFinite(value) || Number.isNaN(value))
}

function validateResultShape(modeId, results) {
	const issues = []

	Object.entries(results || {}).forEach(([key, r]) => {
		if (!r || typeof r !== "object") {
			issues.push(`${modeId}.${key}: result missing object shape`)
		return
		}

		if (!["valid", "missing", "invalid"].includes(r.status)) {
			issues.push(`${modeId}.${key}: invalid status "${r.status}"`)
		}

		if (r.status === "valid" && hasBadNumber(r.value)) {
			issues.push(`${modeId}.${key}: valid result contains NaN/Infinity`)
		}
	})

	return issues
}

export function runModeSanityTests() {
	const allIssues = []
	const rows = []

	registry.forEach( mode => {
		try {
			const state = buildDefaultState(mode)
			const out = mode.calculate(state, mode) || {}
			const results = out.results || {}
			const issues = validateResultShape(mode.id, results)

			rows.push({
				mode: mode.id,
				status: issues.length ? "FAIL" : "PASS",
				issues: issues.length
			})

			allIssues.push(...issues)
		}
		catch (e) {
			const msg = `${mode.id}: threw error "${e.message || "Unknown error"}"`
			allIssues.push(msg)
			rows.push({
				mode: mode.id,
				status: "FAIL",
				issues: 1
			})
		}
	})

	console.group("Mode Sanity Tests")
	console.table(rows)

	if (allIssues.length) {
		console.error("Sanity test issues:", allIssues)
	}
	else {
		console.info("All mode sanity tests passed.")
	}
	console.groupEnd()

	return { rows, issues: allIssues }
}