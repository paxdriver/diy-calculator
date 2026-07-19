import React from "react"
import { unitsForFamily } from "../core/units/convert.js"

export default function FieldRow({ field, value, unit, onValueChange, onUnitChange }) {
	const showUnit = field.unitFamily && field.inputType !== "select"
	const allowed = field.allowedUnits || unitsForFamily(field.unitFamily)

	return (
	<div className="field-row">
		<label>{field.label}</label>

		{field.inputType === "select" ? (
			<select value={value || ""} onChange={(e) => onValueChange(e.target.value)}>
			{(field.options || []).map((opt) => (
				<option key={opt.value} value={opt.value}>
				{opt.label}
				</option>
			))}
			</select>
		) : (
			<input
			type="number"
			value={value ?? ""}
			min={field.min}
			step={field.step || "any"}
			placeholder={field.placeholder || ""}
			onChange={(e) => onValueChange(e.target.value)}
			/>
		)}

		{showUnit && (
			<select value={unit || field.defaultUnit} onChange={(e) => onUnitChange(e.target.value)}>
			{allowed.map((u) => (
				<option key={u} value={u}>
				{u}
				</option>
			))}
			</select>
		)}
	</div>
	)
}