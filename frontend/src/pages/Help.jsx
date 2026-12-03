import { useState } from 'react';
import { Card, PageHeader } from '../components/ui.jsx';

const FAQ = [
  ['What happens if this screen loses connection?', 'Nothing changes on the unit. It keeps reading its sensors, running the fan rule and logging to its SD card. The screen shows "Unit offline" and catches up when the link returns.'],
  ['When does the ventilation fan run?', 'In automatic mode it turns on when humidity reaches 80 % or gas reaches 60, and turns off once humidity is below 70 % and gas below 45 (Settings shows the full rule). Use the button on Overview to force it on or off, and "Back to automatic" to hand control back.'],
  ['Why does gas say "Warming up"?', 'The MQ-135 gas sensor needs a few minutes after power-on before its readings are meaningful. The first time, the unit takes its clean-air baseline automatically once it has warmed up.'],
  ['How do I calibrate the sensors?', 'Open Unit in the admin view. Gas: set the clean-air baseline in fresh air, then the high reference with strong gas. Scale: tare with the platform empty, then put a known weight on it and calibrate.'],
  ['Where does History come from?', 'The recorder on this laptop (backend/recorder) saves every reading the unit sends. History only covers the time the recorder was running.'],
  ['What does the temperature band 55–65 °C mean?', 'That is the range where thermophilic composting works best. The unit alerts if the core goes above 65 °C.'],
];

export default function Help() {
  const [open, setOpen] = useState(0);
  return (
    <>
      <PageHeader eyebrow="HELP" title="Help & About" intro="Answers to common questions, and what Solum is." />
      <div className="flex flex-wrap items-start gap-3.5">
        <Card className="min-w-0 flex-[2_1_520px]">
          {FAQ.map(([q, a], i) => (
            <div key={q} className="border-b border-sand last:border-b-0">
              <button type="button" aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}
                className="flex w-full items-center justify-between gap-3.5 border-0 bg-transparent px-6 py-4 text-left text-[14.5px] font-medium text-ink">
                <span>{q}</span>
                <span className="shrink-0 font-mono text-sm text-muted">{open === i ? '−' : '+'}</span>
              </button>
              {open === i && <div className="max-w-[620px] px-6 pb-[18px] text-[13.5px] leading-[1.65] text-body">{a}</div>}
            </div>
          ))}
        </Card>
        <div className="flex min-w-0 flex-[1_1_300px] flex-col gap-2.5 bg-forest p-[22px] text-paper">
          <span className="font-mono text-[10px] tracking-[0.14em] text-amber">ABOUT SOLUM</span>
          <span className="font-serif text-2xl leading-[1.15] tracking-[-0.01em]">A local loop, made visible.</span>
          <span className="text-[13px] leading-[1.6] text-sage">Solum is a community bio-waste converter for Philippine households and small farms — turning kitchen scraps into soil input, with the process visible on this interface.</span>
        </div>
      </div>
    </>
  );
}
