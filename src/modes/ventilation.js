import { valid, missing } from "../core/calc/status.js"
import { readCanonical, readNumber } from "../core/calc/helpers.js"

export default {
	id: "ventilation",
	label: "Ventilation / Airflow",
	description: "Compute airflow, ACH, and air-change interval from room volume and occupancy assumptions.",
	unitFamilies: ["length", "volume", "airflow", "time"],
	fields: [
		{ id: "length", label: "Length", kind: "input", unitFamily: "length", defaultUnit: "ft" },
		{ id: "width", label: "Width", kind: "input", unitFamily: "length", defaultUnit: "ft" },
		{ id: "height", label: "Height", kind: "input", unitFamily: "length", defaultUnit: "ft" },
		{ id: "directVolume", label: "Direct volume", kind: "input", unitFamily: "volume", defaultUnit: "ft3" },
		{ id: "airflow", label: "Airflow", kind: "input", unitFamily: "airflow", defaultUnit: "cfm" },
		{ id: "ach", label: "Target ACH", kind: "input", defaultValue: 6 },

		{ id: "occupancy", label: "Occupancy count", kind: "assumption", defaultValue: 0 },
		{ id: "airflowPerPerson", label: "Airflow per person", kind: "assumption", unitFamily: "airflow", defaultUnit: "cfm", defaultValue: 10 },

		{ id: "volume", label: "Room volume", kind: "output", unitFamily: "volume", defaultUnit: "ft3", dependencies: ["directVolume", "length", "width", "height"] },
		{ id: "airflowFromAch", label: "Airflow from ACH", kind: "output", unitFamily: "airflow", defaultUnit: "cfm", dependencies: ["volume", "ach"] },
		{ id: "achFromAirflow", label: "ACH from airflow", kind: "output", dependencies: ["airflow", "volume"] },
		{ id: "airflowFromOccupancy", label: "Airflow from occupancy", kind: "output", unitFamily: "airflow", defaultUnit: "cfm", dependencies: ["occupancy", "airflowPerPerson"] },
		{ id: "interval", label: "Air-change interval", kind: "output", unitFamily: "time", defaultUnit: "min", dependencies: ["ach"] }
	],
	notes: ["Direct airflow entry will still populate derived airflow outputs even without room dimensions."],
	disclaimer: "Planning use only; not a full ventilation design tool.",
	calculate(state) {
		const results = {}
		const L = readCanonical(state, "length", "length", "ft", "inputs")
		const W = readCanonical(state, "width", "length", "ft", "inputs")
		const H = readCanonical(state, "height", "length", "ft", "inputs")
		const directVol = readCanonical(state, "directVolume", "volume", "ft3", "inputs")
		const airflow = readCanonical(state, "airflow", "airflow", "cfm", "inputs")
		const ach = readNumber(state, "ach", "inputs")
		const occ = readNumber(state, "occupancy", "assumptions")
		const per = readCanonical(state, "airflowPerPerson", "airflow", "cfm", "assumptions")

		const volume = directVol !== null ? directVol : (L !== null && W !== null && H !== null ? L * W * H : null)

		if (volume === null) results.volume = missing(["directVolume", "length", "width", "height"])
		else results.volume = valid(volume, "m3")

		if (volume !== null && ach !== null && ach > 0) {
			results.airflowFromAch = valid(volume * ach, "m3_h")
			results.interval = valid(3600 / ach, "s")
		} 
		else {
			results.airflowFromAch = missing(["volume", "ach"])
			results.interval = missing(["ach"])
		}

		if (volume !== null && airflow !== null && volume > 0) {
			results.achFromAirflow = valid(airflow / volume, null)
		} 
		else {
			results.achFromAirflow = missing(["airflow", "volume"])
		}

		if (occ !== null && per !== null && occ >= 0) {
			results.airflowFromOccupancy = valid(occ * per, "m3_h")
		} 
		else {
			results.airflowFromOccupancy = missing(["occupancy", "airflowPerPerson"])
		}

		return { results }
	}
}