import React from "react";
import { useCalculator } from "../context/CalculatorContext.jsx";
import ModeNav from "../components/ModeNav.jsx";
import ModePanel from "../components/ModePanel.jsx";
import ConverterPanel from "../components/ConverterPanel.jsx";

export default function AppShell() {
const { activeModeId, getModeConfig } = useCalculator();
const mode = getModeConfig(activeModeId);

return (
	<div className="app-shell">
	<aside className="sidebar">
		<h1>Project Calculators</h1>
		<ModeNav />
	</aside>

	<main className="main-pane">
		<ModePanel mode={mode} />
	</main>

	<aside className="right-pane">
		<ConverterPanel mode={mode} />
	</aside>
	</div>
);
}