import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import registry from "../modes/registry.js";

const STORAGE_KEY = "diy_calc_state_v1";
const CalculatorContext = createContext(null);

function buildInitialModeState(mode, restored) {
const fields = mode.fields || [];
const defaultInputs = {};
const defaultAssumptions = {};
const defaultUnits = {};

fields.forEach((f) => {
	if ((f.kind === "input" || f.kind === "assumption") && f.defaultValue !== undefined) {
	if (f.kind === "input") defaultInputs[f.id] = String(f.defaultValue);
	if (f.kind === "assumption") defaultAssumptions[f.id] = String(f.defaultValue);
	}
	if (f.unitFamily && f.defaultUnit) defaultUnits[f.id] = f.defaultUnit;
});

const base = {
	inputs: defaultInputs,
	assumptions: defaultAssumptions,
	units: defaultUnits,
	submode: mode.submodes?.[0]?.id || null,
	results: {},
	summary: ""
};

return restored ? { ...base, ...restored } : base;
}

function recalcMode(mode, modeState) {
try {
	const out = mode.calculate(modeState, mode);
	return {
	...modeState,
	results: out?.results || {},
	summary: out?.summary || ""
	};
} catch (e) {
	return {
	...modeState,
	results: {},
	summary: `Calculation error: ${e.message || "Unknown error"}`
	};
}
}

export function CalculatorProvider({ children }) {
const restored = (() => {
	try {
	const raw = localStorage.getItem(STORAGE_KEY);
	return raw ? JSON.parse(raw) : null;
	} catch {
	return null;
	}
})();

const [activeModeId, setActiveModeId] = useState(restored?.activeModeId || registry[0].id);
const [unitPreference, setUnitPreference] = useState(restored?.unitPreference || "us");

const [modeStates, setModeStates] = useState(() => {
	const map = {};
	registry.forEach((mode) => {
	const restoredMode = restored?.modeStates?.[mode.id];
	const seeded = buildInitialModeState(mode, restoredMode);
	map[mode.id] = recalcMode(mode, seeded);
	});
	return map;
});

useEffect(() => {
	localStorage.setItem(
	STORAGE_KEY,
	JSON.stringify({
		activeModeId,
		unitPreference,
		modeStates
	})
	);
}, [activeModeId, unitPreference, modeStates]);

const getModeConfig = (modeId) => registry.find((m) => m.id === modeId);

const updateInput = (modeId, fieldId, value) => {
	const mode = getModeConfig(modeId);
	setModeStates((prev) => {
	const current = prev[modeId];
	const next = {
		...current,
		inputs: { ...current.inputs, [fieldId]: value }
	};
	return { ...prev, [modeId]: recalcMode(mode, next) };
	});
};

const updateAssumption = (modeId, fieldId, value) => {
	const mode = getModeConfig(modeId);
	setModeStates((prev) => {
	const current = prev[modeId];
	const next = {
		...current,
		assumptions: { ...current.assumptions, [fieldId]: value }
	};
	return { ...prev, [modeId]: recalcMode(mode, next) };
	});
};

const updateUnit = (modeId, fieldId, unit) => {
	const mode = getModeConfig(modeId);
	setModeStates((prev) => {
	const current = prev[modeId];
	const next = {
		...current,
		units: { ...current.units, [fieldId]: unit }
	};
	return { ...prev, [modeId]: recalcMode(mode, next) };
	});
};

const updateSubmode = (modeId, submode) => {
	const mode = getModeConfig(modeId);
	setModeStates((prev) => {
	const current = prev[modeId];
	const next = { ...current, submode };
	return { ...prev, [modeId]: recalcMode(mode, next) };
	});
};

const value = useMemo(
	() => ({
	modes: registry,
	activeModeId,
	setActiveModeId,
	unitPreference,
	setUnitPreference,
	modeStates,
	getModeConfig,
	updateInput,
	updateAssumption,
	updateUnit,
	updateSubmode
	}),
	[activeModeId, unitPreference, modeStates]
);

return <CalculatorContext.Provider value={value}>{children}</CalculatorContext.Provider>;
}

export function useCalculator() {
const ctx = useContext(CalculatorContext);
if (!ctx) throw new Error("useCalculator must be used inside CalculatorProvider");
return ctx;
}