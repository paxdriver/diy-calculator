import React, { useState } from "react"

export default function CollapsibleSection({ title, defaultOpen = true, children }) {
	const [open, setOpen] = useState(defaultOpen)

	return (
		<section className="collapsible">
			<button className="collapsible-toggle" onClick={() => setOpen((v) => !v)} type="button">
				<span>{title}</span>
				<span>{open ? "Hide" : "Show"}</span>
			</button>
			{open ? <div className="collapsible-content">{children}</div> : null}
		</section>
	)
}