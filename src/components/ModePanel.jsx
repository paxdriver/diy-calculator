import React from "react"
import { useCalculator } from "../context/CalculatorContext.jsx"
import FieldRow from "./FieldRow.jsx"
import ResultRow from "./ResultRow.jsx"
import CollapsibleSection from "./CollapsibleSection.jsx"

export default function ModePanel({ mode }) {
	const {
		modeStates,
		updateInput,
		updateAssumption,
		updateUnit,
		updateSubmode
	} = useCalculator()

	const state = modeStates[mode.id]
	const fields = mode.fields || []
	const depLabelMap = fields.reduce((acc, f) => {
		acc[f.id] = f.label
		return acc
	}, {})

	const visible = f => {
		if (!f.submodes || f.submodes.length === 0) return true
		return f.submodes.includes(state.submode)
	}

	const inputFields = fields.filter( f => f.kind === "input" && visible(f))
	const assumptionFields = fields.filter( f => f.kind === "assumption" && visible(f))
	const outputFields = fields.filter( f => f.kind === "output" && visible(f))

	return (<section>
		<h2>{mode.label}</h2>
		<p>{mode.description}</p>

		{mode.submodes?.length ? (
			<div className="field-row">
			<label>Submode</label>
				<select value={state.submode || ""} onChange={ e => updateSubmode(mode.id, e.target.value) }>
					{mode.submodes.map((s) => (
						<option key={s.id} value={s.id}>
							{s.label}
						</option>
					))}
				</select>
			</div>
		) : null}

		<CollapsibleSection title="Inputs" defaultOpen>
			{inputFields.map( field => {
				const value = state.inputs?.[field.id] ?? ""
				const unit = state.units?.[field.id] || field.defaultUnit || ""
				return (
					<FieldRow
						key={field.id}
						field={field}
						value={value}
						unit={unit}
						onValueChange={(v) => updateInput(mode.id, field.id, v)}
						onUnitChange={(u) => updateUnit(mode.id, field.id, u)}
					/>
				)
			})}
		</CollapsibleSection>

		<CollapsibleSection title="Assumptions" defaultOpen>
			{assumptionFields.map( field => {
				const value = state.assumptions?.[field.id] ?? ""
				const unit = state.units?.[field.id] || field.defaultUnit || ""
				return (
					<FieldRow
						key={field.id}
						field={field}
						value={value}
						unit={unit}
						onValueChange={ v => updateAssumption(mode.id, field.id, v)}
						onUnitChange={ u => updateUnit(mode.id, field.id, u)}
					/>
				)
			})}
		</CollapsibleSection>

		<CollapsibleSection title="Results" defaultOpen>
			{outputFields.map( field => (
				<ResultRow
					key={field.id}
					field={field}
					result={state.results[field.id]}
					unit={state.units?.[field.id] || field.defaultUnit || ""}
					onUnitChange={ u => updateUnit(mode.id, field.id, u)}
					depLabelMap={depLabelMap}
				/>
			))}
		</CollapsibleSection>

		{state.summary ? <div className="summary">{state.summary}</div> : null}

		{(mode.notes?.length || mode.disclaimer) ? (
			<CollapsibleSection title="Notes and Disclaimer" defaultOpen={false}>
			{mode.notes?.length ? (
				<div className="notes">
					{mode.notes.map( (n, i) => (
						<p key={i}>{n}</p>
					))}
				</div>
			) : null}

			{mode.disclaimer ? <p className="disclaimer">{mode.disclaimer}</p> : null}
			
			</CollapsibleSection>
		) : null}
	</section>)
}