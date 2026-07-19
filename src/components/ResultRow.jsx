import React from "react"
import { fromCanonical, formatNumber, unitsForFamily } from "../core/units/convert.js"
import { buildDependencyMessage } from "../core/calc/dependencyText.js"

export default function ResultRow({ field, result, unit, onUnitChange, depLabelMap }) {
	const allowed = field.allowedUnits || unitsForFamily(field.unitFamily)
	const status = result?.status || "missing"
	const helper = buildDependencyMessage(field, result, depLabelMap)

	let content = ""
	if (result?.status === "valid") {
		if (field.unitFamily) {
			const displayUnit = unit || field.defaultUnit
			const converted = fromCanonical(field.unitFamily, result.value, displayUnit)
			content = converted === null ? "" : formatNumber(converted, 3)
		} 
		else {
			content = typeof result.value === "number" ? formatNumber(result.value, 3) : String(result.value)
		}
	}

	return ( <div className={`field-row output status-${status}`}>
		<label>{field.label}</label>
		<div className="result-value">{content}</div>

		{field.unitFamily ? (
			<select value={unit || field.defaultUnit} onChange={(e) => onUnitChange(e.target.value)}>
			{allowed.map((u) => (
				<option key={u} value={u}>
				{u}
				</option>
			))}
			</select>
		) : (
			<div />
		)}

			{helper ? <small className={`helper ${status === "invalid" ? "helper-invalid" : ""}`}>{helper}</small> : null}
	</div>)
}