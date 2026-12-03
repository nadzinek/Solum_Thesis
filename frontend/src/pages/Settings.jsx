import { Link, useOutletContext } from 'react-router-dom';
import { Card, PageHeader, Row, Segmented } from '../components/ui.jsx';
import { BAND, FAN_RULE, LIMITS } from '../lib/limits.js';

const title = 'mb-1 font-mono text-[10px] tracking-[0.14em] text-muted';

export default function Settings() {
  const { role, setRole } = useOutletContext();
  return (
    <>
      <PageHeader eyebrow="SOLUM-01" title="Settings" intro="How the unit decides, and how you use this screen." />

      <div className="flex flex-wrap items-start gap-3.5">
        <Card className="flex min-w-0 flex-[1_1_380px] flex-col px-[22px] py-5">
          <span className={title}>ALERT LIMITS</span>
          <Row label="Core temperature" value={`above ${LIMITS.temp} °C`} />
          <Row label="Gas level" value={`above ${LIMITS.gas} / 100`} />
          <Row label="Batch weight" value={`above ${LIMITS.kg} kg`} />
          <Row label="Sensor" value="stops reporting" />
          <Row label="Temperature target" value={`${BAND[0]}–${BAND[1]} °C`} last />
          <span className={`${title} mt-5`}>VENTILATION FAN · AUTOMATIC RULE</span>
          <Row label="Turns on" value={`humidity ≥ ${FAN_RULE.humOn} % or gas ≥ ${FAN_RULE.gasOn}`} />
          <Row label="Turns off" value={`humidity < ${FAN_RULE.humOff} % and gas < ${FAN_RULE.gasOff}`} />
          <Row label="Minimum time on / off" value="30 s" last />
          <p className="mt-3 mb-0 text-[12px] leading-[1.55] text-body">These values are set in the firmware (firmware/Solum/Solum.ino) and apply even when this screen is closed.</p>
        </Card>

        <Card className="flex min-w-0 flex-[1_1_300px] flex-col gap-3 px-[22px] py-5">
          <span className={title}>ACCOUNT</span>
          <span className="text-[13px] leading-[1.55] text-body">Choose the view. <strong>Admin</strong> adds calibration and restart on the Unit page. Accounts are not checked yet, so this switch is the only role control.</span>
          <div className="self-start">
            <Segmented label="View" options={[['admin', 'ADMIN'], ['user', 'USER']]} value={role} onChange={setRole} size="h-[34px] px-4" />
          </div>
          <Link to="/login" className="mt-2 self-start border-b border-rule pb-px text-[13px] font-medium no-underline">Sign out</Link>
        </Card>
      </div>
    </>
  );
}
