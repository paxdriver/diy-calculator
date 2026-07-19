# DIY-CALCULATOR

A browser-based multi-calculator for home projects, DIY planning, and practical sizing/estimation work.

This project is designed as a single portable web app that gives users one place to do the kinds of calculations they otherwise have to hunt down across many different websites. It is not intended to replace licensed professionals, code compliance review, or manufacturer instructions. It is intended to help individuals estimate quantities, compare units, and make rough sizing decisions before buying materials or equipment.

The app focuses on calculators that are genuinely useful in practice, especially when:
- the user needs to buy the right quantity the first time,
- units vary across products and regions,
- rough sizing guidance is helpful,
- calculations depend on a few related inputs,
- multiple derived values can be populated automatically from partial inputs.

## Screenshot 1
![Screenshot 1](./screenshot-1.png)

## Screenshot 2
![Screenshot 2](./screenshot-2.png)

## Goals

- Provide a single web app with multiple practical calculators.
- Make calculations responsive and interconnected: when a user enters a value, all other fields that can be derived from available data should update automatically.
- Support both US customary and metric units throughout the app.
- Keep the tool useful on desktop, tablet, and mobile.
- Avoid overcomplicating workflows with unnecessary categorization or wizard-style questionnaires.
- Make assumptions visible and editable where appropriate.
- Show results only when enough information is available to calculate them.
- Leave unavailable results empty and explain missing requirements with tooltips or helper text.

## Non-goals

This project is not intended to:
- replace professional engineering, design, code review, or trade experience,
- provide code-compliant HVAC sizing,
- perform full Manual J or equivalent load calculations,
- perform structural design,
- optimize complex carpet or floorplan layouts,
- recommend specific commercial products or brands,
- provide legally authoritative guidance.

## Design philosophy

The app should behave more like a practical calculation surface than a collection of isolated forms.

Users should be able to enter whatever values they already know. The app should then infer and populate every related value it can calculate from the currently available inputs.

Examples:
- If the user enters a plumbing flow rate, related flow units and derivative values should populate automatically.
- If the user enters room dimensions but not tile size, tile count should remain empty, but any calculations that only require area, such as rough thinset estimation by thickness/coverage assumptions, may still populate.
- If the user enters a room volume and target ACH, airflow requirements should populate immediately.
- If required fields for a given output are missing, that output stays blank and indicates what inputs are needed.

This means each page or mode is not a linear form. It is a reactive calculator workspace with partially independent outputs.

## Core principles

- No emojis anywhere in the project UI, README examples, source comments, or generated copy.
- Mobile-first but fully usable on desktop.
- Accessible and keyboard-friendly.
- Clear unit handling.
- Fast updates on input change.
- Explicit assumptions.
- Conservative wording around heuristic outputs.
- Clean separation between exact calculations and rough sizing estimates.

## Main features

### Shared features
- US and metric unit support
- Context-aware unit converter panel
- Reactive calculations that update on every change
- Tooltips/helper text explaining why a field is blank
- Clear distinction between:
  - direct calculations,
  - derived values,
  - rough estimates,
  - assumptions and notes
- Optional advanced settings for waste factors, grout width, product yields, etc.

### Calculator areas included in v1

#### Tile and flooring
- Tile quantity estimator
- Hardwood carton estimator
- Insulation quantity estimator

#### Mixes and materials
- Thinset / mortar estimator
- Grout estimator
- Floor patch / self-leveler estimator
- Concrete estimator

#### Air and comfort
- Ventilation / airflow calculator
- AC rough sizing calculator
- Heater rough sizing calculator
- Dehumidifier sizing helper

#### Plumbing and flow
- Pipe sizing / flow / velocity / pressure-loss helper
- Fill / drain / transfer time calculator

## Why these calculators are included

These calculators were selected because they offer practical value beyond trivial arithmetic:
- they often involve mixed unit systems,
- product packaging and yield matter,
- waste or layout assumptions matter,
- users benefit from rough planning guidance,
- buying too little can be costly or inconvenient,
- there is value in having all related conversions in one place.

Some calculators were intentionally excluded from v1 because they are either too trivial to justify dedicated UI, too dependent on site-specific judgment, or too complex relative to the benefit.

Examples intentionally excluded:
- carpet layout optimization,
- drywall sheet estimation,
- simple underlayment area estimation,
- sealant/caulk estimation,
- advanced duct design,
- structural sizing.

## Calculator behavior

Each calculator page should support partial input entry.

The app should:
- watch all relevant inputs,
- calculate every value that can be determined from current state,
- leave undeterminable outputs blank,
- explain missing dependencies when practical.

This allows the user to enter values in any reasonable order.

### Example behavior
- Enter room length and width:
  - area populates
  - paint estimate may populate if coverage/coats are known
  - tile count stays empty until tile dimensions are entered
  - thinset estimate may populate if area plus coverage assumptions are available
- Enter flow in GPM:
  - L/min, m³/h, ft³/min, and related flow conversions populate
  - if pipe diameter is also entered, velocity populates
  - if length and roughness assumptions are available, pressure-loss estimate populates

## Unit handling

The app should support both:
- US customary
- Metric

It should also provide a shared unit conversion panel that adapts to the currently active calculator.

The converter should:
- default to the most relevant unit families for the active page,
- allow quick conversion among related units,
- not require the user to declare intent,
- update outputs reactively.

Relevant unit families include:
- length
- area
- volume
- flow
- velocity
- pressure
- temperature
- energy/power
- airflow
- moisture capacity
- mass where needed

## Heuristic calculators and disclaimers

Some calculators in this project are exact or near-exact given the provided assumptions. Others are rough planning aids.

### Mostly direct calculators
- tile count
- grout quantity
- thinset/mortar quantity
- concrete volume
- floor patch quantity
- fill/drain time
- flow unit conversions
- basic area/volume/unit conversions

### Heuristic or simplified sizing helpers
- AC sizing
- space heater sizing
- dehumidifier sizing
- ventilation recommendations
- pressure-loss estimates under simplified assumptions

Heuristic tools must be clearly labeled as rough estimates. Results should avoid language that implies code compliance or guaranteed equipment suitability.

## Hardwood guidance

The hardwood calculator should include practical notes such as:
- acclimate material according to manufacturer instructions,
- check indoor relative humidity before installation,
- use a moisture meter on both hardwood and subfloor,
- ensure moisture differential is within manufacturer limits,
- leave required expansion gaps,
- buying enough cartons from the same dye lot can matter.

These notes are part of the value of the app and should be shown as guidance, not just hidden in documentation.

## Tile guidance

The tile calculator should support:
- editable grout width,
- a sensible default grout width,
- layout-dependent waste assumptions,
- rectangular layouts first,
- future extensibility for more complex layouts.

The app should recognize that a centered or symmetry-driven layout may increase cuts and waste compared with a corner-start layout. This should be reflected through editable assumptions rather than pretending to optimize a full layout engine in v1.

## Mix estimators guidance

For mortar, thinset, grout, patch, and concrete-related estimators:
- quantities should be based on area/volume/yield relationships,
- users should be able to edit product yield assumptions,
- the UI may include approximate consistency guidance,
- the UI must remind users that manufacturer water ranges and mixing instructions take precedence,
- the app should avoid implying exact water quantities unless the ratio is explicitly user-provided or clearly labeled as generic.

## Concrete estimator guidance

The concrete estimator should cover common DIY use cases:
- slabs/pads
- cylindrical post holes
- sonotube piers
- trench/strip footings

It should provide:
- volume estimates
- bag count estimates
- optional overage
- practical notes on frost depth, local code, excavation irregularity, and overwatering risk

It should not attempt structural design or footing approval logic.

## Technology expectations

This project should be lightweight, portable, and easy to host from GitHub Pages or a similar static host.

Preferred characteristics:
- no backend required for v1
- no account system
- no telemetry required
- static asset deployment possible
- responsive UI
- maintainable code structure
- easy to extend with new calculators later

## Accessibility expectations

- Semantic HTML where possible
- Keyboard-navigable controls
- Adequate color contrast
- ARIA labels where needed
- Visible focus states
- Inputs and outputs clearly labeled
- Tooltips/helper text accessible on touch and keyboard, not hover-only

## Future possibilities

Potential future additions may include:
- more advanced room geometry handling,
- layout previews,
- saved presets,
- import/export of project settings,
- trim/baseboard estimation,
- AI-assisted drawing interpretation,
- more advanced floorplan reasoning,
- richer HVAC/ventilation visualizations.

These are not part of v1.

## Development priorities

1. Build a clean reactive calculation framework.
2. Implement shared unit conversion and dependency-aware result updates.
3. Establish a consistent page/mode pattern.
4. Add calculators with the highest practical value.
5. Clearly separate direct calculations from rough estimates.
6. Keep assumptions editable and visible.
7. Make the app easy to extend.

## Contributing direction

If extending this project:
- preserve the no-emoji rule,
- keep language practical and professional,
- avoid adding calculators that are trivial, misleading, or too code/regulation-specific without strong justification,
- maintain the reactive "calculate what you can from available inputs" behavior,
- document assumptions clearly.

## License

[Choose your preferred license]
