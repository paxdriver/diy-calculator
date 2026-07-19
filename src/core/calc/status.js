export function valid(value, unit = null, meta = {}) {
	return {
		status: "valid",
		value,
		unit,
		source: meta.source || "",
		confidence: meta.confidence || "exact",
		missingDependencies: []
	}
}

export function missing(deps = [], message = "") {
	return {
		status: "missing",
		value: null,
		unit: null,
		source: "",
		confidence: "exact",
		missingDependencies: deps,
		message
	}
}

export function invalid(message = "Invalid input") {
	return {
		status: "invalid",
		value: null,
		unit: null,
		source: "",
		confidence: "exact",
		missingDependencies: [],
		message
	}
}