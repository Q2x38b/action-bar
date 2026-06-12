import styled from '@emotion/styled';
import { observer } from 'mobx-react-lite';
import { tokens } from '../theme/tokens.stylex';
import { timerStore } from '../store/TimerStore';
import { formatDuration } from '../engine/timers';
import { Icon } from './icons';

const Row = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  width: min(680px, calc(100vw - 32px));
  margin-bottom: 10px;
`;

const Widget = styled.div<{ done?: boolean }>`
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 12px;
  background: ${tokens.surface};
  border: 1px solid ${(p) => (p.done ? tokens.accent : tokens.borderStrong)};
  border-radius: ${tokens.radiusCard};
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.35);
`;

const Time = styled.span<{ done?: boolean }>`
  font-size: 17px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  color: ${(p) => (p.done ? tokens.accentText : tokens.text)};
`;

const Label = styled.span`
  font-size: 11px;
  color: ${tokens.textTertiary};
`;

const MiniTicks = styled.div`
  display: flex;
  align-items: center;
  gap: 2px;
`;

const MiniTick = styled.div<{ lit: boolean }>`
  width: 3px;
  height: 10px;
  border-radius: 1.5px;
  background: ${(p) => (p.lit ? tokens.accent : 'rgba(255,255,255,0.14)')};
`;

const Btn = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border-radius: 7px;
  color: ${tokens.textSecondary};
  background: ${tokens.surfaceRaised};
  border: 1px solid ${tokens.border};

  &:active {
    transform: scale(0.94);
  }
`;

export const Timers = observer(function Timers() {
  if (!timerStore.active) return null;
  const now = timerStore.now;

  return (
    <Row>
      {timerStore.timers.map((t) => {
        const remaining = Math.max(0, t.endsAt - now);
        const progress = 1 - remaining / t.totalMs;
        return (
          <Widget key={t.id} done={t.done}>
            <Icon name="clock" size={14} />
            <div>
              <Time done={t.done}>{t.done ? 'Done' : formatDuration(remaining)}</Time>{' '}
              <Label>{t.label}</Label>
              <MiniTicks>
                {Array.from({ length: 16 }, (_, i) => (
                  <MiniTick key={i} lit={i < Math.round(progress * 16)} />
                ))}
              </MiniTicks>
            </div>
            <Btn onClick={() => timerStore.dismiss(t.id)} aria-label="Dismiss timer">
              <Icon name="x" size={12} />
            </Btn>
          </Widget>
        );
      })}

      {timerStore.stopwatch && (
        <Widget>
          <Icon name="clock" size={14} />
          <div>
            <Time>{formatDuration(now - timerStore.stopwatch.startedAt)}</Time>{' '}
            <Label>
              stopwatch
              {timerStore.stopwatch.laps.length > 0 &&
                ` · laps ${timerStore.stopwatch.laps.slice(-3).map((l) => formatDuration(l)).join(' · ')}`}
            </Label>
          </div>
          <Btn onClick={timerStore.lap} aria-label="Lap">
            <Icon name="flag" size={12} />
          </Btn>
          <Btn onClick={timerStore.stopStopwatch} aria-label="Stop stopwatch">
            <Icon name="stop" size={12} />
          </Btn>
        </Widget>
      )}
    </Row>
  );
});
