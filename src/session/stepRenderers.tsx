import type { StepRenderers } from './SessionScreen'
import { DayStep, OutfitsStep, PaletteStep, PeopleStep, RitualsStep, TensionStep, TimingStep, WorldsStep } from './steps'

/** Which screen draws each kind of session step. */
export const stepRenderers: StepRenderers = {
  day: (p) => <DayStep {...p} />,
  palette: (p) => <PaletteStep {...p} />,
  people: (p) => <PeopleStep {...p} />,
  timing: (p) => <TimingStep {...p} />,
  worlds: (p) => <WorldsStep {...p} />,
  outfits: (p) => <OutfitsStep {...p} />,
  tension: (p) => <TensionStep key={p.step.id} {...p} />,
  rituals: (p) => <RitualsStep {...p} />,
}
