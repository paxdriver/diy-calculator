import React, { useEffect, useRef } from "react"
import { CalculatorProvider } from "../context/CalculatorContext.jsx"
import AppShell from "./AppShell.jsx"
import { runModeSanityTests } from "../core/testing/modeSanity.js"

function DevSanityRunner() {
	const ran = useRef(false)

	useEffect(() => {
		if (!import.meta.env.DEV) return
		if (ran.current) return
		ran.current = true
		runModeSanityTests()
	}, [])

	return null
}

export default function App() {
	return (
		<CalculatorProvider>
		<DevSanityRunner />
		<AppShell />
		</CalculatorProvider>
	)
}