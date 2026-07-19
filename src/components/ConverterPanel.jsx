import React, { useMemo, useState } from "react";
import { unitsForFamily, toCanonical, fromCanonical, formatNumber } from "../core/units/convert.js";

export default function ConverterPanel({ mode }) {
	const families = mode.unitFamilies || []
	const [family, setFamily] = useState(families[0] || "length")
	const [value, setValue] = useState("")
	const [unit, setUnit] = useState(unitsForFamily(family)[0] || "m")

	const units = unitsForFamily(family)

	const converted = useMemo(() => {
		const c = toCanonical(family, value, unit);
		if (c === null) return [];
		return units.map((u) => ({ unit: u, value: fromCanonical(family, c, u) }));
	}, [family, value, unit, units]);

	return ( <section className="converter">
		<h3>Unit Converter</h3>

		<div className="field-row">
			<label>Family</label>
			<select
				value={family}
				onChange={(e) => {
					const f = e.target.value;
					setFamily(f);
					setUnit(unitsForFamily(f)[0] || "");
				}}
			>
				{families.map((f) => (
					<option key={f} value={f}>
						{f}
					</option>
				))}
			</select>
		</div>

		<div className="field-row">
			<label>Value</label>
			<input type="number" value={value} onChange={ e => setValue(e.target.value)} />
			<select value={unit} onChange={(e) => setUnit(e.target.value)}>
				{units.map( u => (
					<option key={u} value={u}>
						{u}
					</option>
				))}
			</select>
		</div>

		<div className="converter-results">
			{converted.map( row => (
				<div key={row.unit} className="converter-row">
					<span>{row.unit}</span>
					<strong>{formatNumber(row.value, 5)}</strong>
				</div>
			))}
		</div>
	</section>)
}