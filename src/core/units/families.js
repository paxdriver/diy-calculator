export const UNIT_FAMILIES = {
	length: ["mm", "cm", "m", "in", "ft", "yd"],
	area: ["cm2", "m2", "in2", "ft2", "yd2"],
	volume: ["ml", "l", "m3", "ft3", "yd3", "gal_us"],
	flow: ["m3_s", "l_s", "l_min", "gpm_us", "ft3_s"],
	airflow: ["m3_h", "m3_s", "cfm"],
	velocity: ["m_s", "ft_s"],
	pressure: ["pa", "kpa", "bar", "psi"],
	temperature: ["c", "f"],
	power: ["w", "kw"],
	heatRate: ["w", "btu_h"],
	time: ["s", "min", "h"],
	humidityCapacity: ["l_day", "pint_day"]
}

export const CANONICAL_UNITS = {
	length: "m",
	area: "m2",
	volume: "m3",
	flow: "m3_s",
	airflow: "m3_h",
	velocity: "m_s",
	pressure: "pa",
	temperature: "c",
	power: "w",
	heatRate: "w",
	time: "s",
	humidityCapacity: "l_day"
}