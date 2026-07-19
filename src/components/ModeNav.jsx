import React from "react"
import { useCalculator } from "../context/CalculatorContext.jsx"

export default function ModeNav() {
	const { modes, activeModeId, setActiveModeId } = useCalculator()

	return (
		<nav className="mode-nav">
		{modes.map((m) => (
			<button
			key={m.id}
			className={m.id === activeModeId ? "active" : ""}
			onClick={() => setActiveModeId(m.id)}
			>
			{m.label}
			</button>
		))}
		</nav>
	)
}