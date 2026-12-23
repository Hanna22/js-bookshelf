import type { ShareResult } from './share';
import { Slip } from './Slip';

interface Props {
  result: ShareResult | null;
  link: string;
  shared: boolean;
  onLeaveShared: () => void;
}

export function ShareSlip({ result, link, shared, onLeaveShared }: Props) {
  if (result === 'copied') return <Slip>The link to this shelf is copied.</Slip>;
  if (result === 'failed') {
    return (
      <Slip>
        <label>
          Copy this link:{' '}
          <input readOnly value={link} onFocus={(event) => event.currentTarget.select()} />
        </label>
      </Slip>
    );
  }
  return (
    <Slip>
      {shared && (
        <>
          <span>Somebody arranged this shelf for you.</span>
          <button type="button" onClick={onLeaveShared}>
            Back to mine
          </button>
        </>
      )}
    </Slip>
  );
}
