export function buildDependencyMessage(field, result, depLabelMap) {
	if (result?.status === "invalid") {
		return result.message || "Invalid inputs"
	}

	if (result?.status === "missing" || !result) {
		const runtimeDeps = result?.missingDependencies || []
		const metaDeps = field?.dependencies || []
		const deps = runtimeDeps.length ? runtimeDeps : metaDeps

		if (!deps.length) {
			return result?.message || "Not enough information"
		}

		const labels = deps.map((id) => depLabelMap[id] || id)
			return `Needs: ${labels.join(", ")}`
		}

	return ""
}