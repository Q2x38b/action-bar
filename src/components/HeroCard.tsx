import styled from '@emotion/styled';
import { keyframes } from '@emotion/react';
import { tokens } from '../theme/tokens.stylex';
import type { HeroData } from '../engine/types';
import { Icon } from './icons';

/**
 * The expanded "smart view" for the selected result — big type, inverse
 * pills and segmented tick bars, borrowed from the reference widgets.
 */

const enter = keyframes`
  from {
    opacity: 0;
    transform: translateY(3px);
    filter: blur(2px);
  }
`;

const Card = styled.div`
  margin: 8px 8px 2px;
  padding: 16px 18px;
  background: ${tokens.surfaceSunken};
  border: 1px solid ${tokens.border};
  border-radius: ${tokens.radiusCard};
  animation: ${enter} 160ms ${tokens.easeOut};
`;

const Eyebrow = styled.div`
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: ${tokens.textTertiary};
  margin-bottom: 10px;
  min-width: 0;

  span {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
`;

/** The "2 min" treatment: high-contrast inverse pill around the headline value. */
const InversePill = styled.div`
  display: inline-block;
  background: ${tokens.pillInverse};
  color: ${tokens.pillInverseText};
  font-size: clamp(22px, 6vw, 30px);
  font-weight: 800;
  letter-spacing: -0.02em;
  line-height: 1;
  padding: 10px 16px;
  border-radius: 12px;
  max-width: 100%;
  overflow-wrap: anywhere;
`;

const BigRow = styled.div`
  display: flex;
  align-items: baseline;
  gap: 10px;
  flex-wrap: wrap;
`;

const BigUnit = styled.span`
  font-size: 19px;
  font-weight: 700;
  color: ${tokens.textSecondary};
`;

const Detail = styled.div`
  margin-top: 12px;
  font-size: 13px;
  color: ${tokens.textSecondary};
`;

const MetaRow = styled.div`
  display: flex;
  gap: 8px;
  margin-top: 14px;
  flex-wrap: wrap;
`;

const MetaChip = styled.div`
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 5px 11px;
  background: ${tokens.surfaceRaised};
  border: 1px solid ${tokens.border};
  border-radius: ${tokens.radiusPill};
  font-size: 12px;
  color: ${tokens.textSecondary};

  b {
    color: ${tokens.text};
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }
`;

/** Segmented tick bar, straight from the sync-progress reference. */
const Ticks = styled.div`
  display: flex;
  align-items: flex-end;
  gap: 3px;
  height: 24px;
  margin-top: 14px;
`;

const Tick = styled.div<{ h: number; lit: boolean }>`
  width: 4px;
  border-radius: 2px;
  height: ${(p) => Math.round(6 + p.h * 18)}px;
  background: ${(p) => (p.lit ? tokens.accent : 'rgba(255,255,255,0.14)')};
`;

function TickBar({ values, litCount }: { values: number[]; litCount?: number }) {
  return (
    <Ticks>
      {values.map((v, i) => (
        <Tick key={i} h={v} lit={litCount === undefined ? true : i < litCount} />
      ))}
    </Ticks>
  );
}

const Mono = styled.div`
  font-family: ${tokens.mono};
  font-size: 13px;
  line-height: 1.6;
  color: ${tokens.text};
  background: ${tokens.surfaceRaised};
  border: 1px solid ${tokens.border};
  border-radius: 10px;
  padding: 12px 14px;
  max-height: 132px;
  overflow-y: auto;
  overflow-wrap: anywhere;
  white-space: pre-wrap;
`;

const Swatch = styled.div<{ bg: string; fg: string }>`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 84px;
  height: 56px;
  border-radius: 12px;
  background: ${(p) => p.bg};
  color: ${(p) => p.fg};
  font-weight: 700;
  font-size: 13px;
  border: 1px solid ${tokens.borderStrong};
  flex-shrink: 0;
`;

const ScaleStrip = styled.div`
  display: flex;
  gap: 3px;
  margin-top: 14px;

  div {
    flex: 1;
    height: 22px;
    border-radius: 5px;
  }
`;

const DefWord = styled.div`
  font-size: 26px;
  font-weight: 750;
  letter-spacing: -0.02em;

  span {
    margin-left: 10px;
    font-size: 14px;
    font-weight: 400;
    color: ${tokens.textTertiary};
  }
`;

export function HeroCard({ hero }: { hero: HeroData }) {
  switch (hero.type) {
    case 'math':
      return (
        <Card>
          <Eyebrow>
            <Icon name="arrowRight" size={12} />
            <span>{hero.expression}</span>
          </Eyebrow>
          <InversePill>{hero.result}</InversePill>
          {hero.annotation && <Detail>{hero.annotation}</Detail>}
        </Card>
      );

    case 'convert':
      return (
        <Card>
          <Eyebrow>
            <Icon name="arrowRight" size={12} />
            <span>{hero.fromLabel}</span>
          </Eyebrow>
          <BigRow>
            <InversePill>{hero.value}</InversePill>
            <BigUnit>{hero.unit}</BigUnit>
          </BigRow>
          {hero.alternates.length > 0 && (
            <MetaRow>
              {hero.alternates.map((a) => (
                <MetaChip key={a.label}>
                  <b>{a.value}</b> {a.label}
                </MetaChip>
              ))}
            </MetaRow>
          )}
        </Card>
      );

    case 'color':
      return (
        <Card>
          <div style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
            <Swatch bg={hero.hex} fg={hero.textOn}>
              {hero.hex}
            </Swatch>
            <div style={{ minWidth: 0 }}>
              <DefWord>
                {hero.hex}
                {hero.name && <span>{hero.name}</span>}
              </DefWord>
              <MetaRow style={{ marginTop: 8 }}>
                <MetaChip>
                  <b>{hero.rgb}</b>
                </MetaChip>
                <MetaChip>
                  <b>{hero.hsl}</b>
                </MetaChip>
              </MetaRow>
            </div>
          </div>
          <ScaleStrip>
            {hero.scale.map((c, i) => (
              <div key={i} style={{ background: c }} />
            ))}
          </ScaleStrip>
        </Card>
      );

    case 'time':
      return (
        <Card>
          <Eyebrow>
            <Icon name="clock" size={12} />
            <span>{hero.place}</span>
          </Eyebrow>
          <BigRow>
            <InversePill>{hero.big}</InversePill>
            {hero.meridiem && <BigUnit>{hero.meridiem}</BigUnit>}
          </BigRow>
          <Detail>
            {hero.detail}
            {hero.offset ? ` · ${hero.offset}` : ''}
          </Detail>
        </Card>
      );

    case 'date':
      return (
        <Card>
          <Eyebrow>
            <Icon name="calendar" size={12} />
            <span>{hero.detail}</span>
          </Eyebrow>
          <BigRow>
            <InversePill>{hero.big}</InversePill>
            <BigUnit>{hero.unit}</BigUnit>
          </BigRow>
          {hero.progress !== undefined && (
            <TickBar
              values={Array.from({ length: 30 }, () => 0.55)}
              litCount={Math.round(hero.progress * 30)}
            />
          )}
        </Card>
      );

    case 'weather':
      return (
        <Card>
          <Eyebrow>
            <Icon name={hero.iconKey} size={13} />
            <span>
              {hero.place} · {hero.condition}
            </span>
          </Eyebrow>
          <BigRow>
            <InversePill>{hero.temp}</InversePill>
            <BigUnit>{hero.feels}</BigUnit>
          </BigRow>
          <MetaRow>
            <MetaChip>
              <b>{hero.hiLo}</b>
            </MetaChip>
            <MetaChip>
              wind <b>{hero.wind}</b>
            </MetaChip>
            <MetaChip>
              humidity <b>{hero.humidity}</b>
            </MetaChip>
          </MetaRow>
          <TickBar values={hero.hourly} />
          <Detail style={{ marginTop: 6, fontSize: 11, color: undefined }}>{hero.hourlyLabel}</Detail>
        </Card>
      );

    case 'currency':
      return (
        <Card>
          <Eyebrow>
            <Icon name="arrowRight" size={12} />
            <span>{hero.fromLabel}</span>
          </Eyebrow>
          <BigRow>
            <InversePill>{hero.value}</InversePill>
            <BigUnit>{hero.code}</BigUnit>
          </BigRow>
          <Detail>{hero.rate}</Detail>
        </Card>
      );

    case 'define':
      return (
        <Card>
          <DefWord>
            {hero.word}
            {hero.phonetic && <span>{hero.phonetic}</span>}
          </DefWord>
          <Detail style={{ marginTop: 4 }}>
            <em style={{ color: 'inherit' }}>{hero.partOfSpeech}</em> — {hero.definition}
          </Detail>
          {hero.example && (
            <Detail style={{ fontStyle: 'italic', marginTop: 8 }}>“{hero.example}”</Detail>
          )}
        </Card>
      );

    case 'text':
      return (
        <Card>
          <Eyebrow>
            <Icon name="type" size={12} />
            <span>{hero.label}</span>
          </Eyebrow>
          <Mono>{hero.output}</Mono>
          {hero.meta && (
            <MetaRow>
              {hero.meta.map((m) => (
                <MetaChip key={m.label}>
                  {m.label.toLowerCase()} <b>{m.value}</b>
                </MetaChip>
              ))}
            </MetaRow>
          )}
        </Card>
      );

    case 'qr':
      return (
        <Card>
          <div style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
            <div style={{ background: '#fff', borderRadius: 12, padding: 8, lineHeight: 0 }}>
              <img src={hero.imageUrl} alt="QR code" width={132} height={132} style={{ display: 'block' }} />
            </div>
            <Detail style={{ marginTop: 0, flex: 1, minWidth: 140, overflowWrap: 'anywhere' }}>{hero.text}</Detail>
          </div>
        </Card>
      );
  }
}
