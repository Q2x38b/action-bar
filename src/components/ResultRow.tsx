import { memo, useEffect, useRef } from 'react';
import styled from '@emotion/styled';
import { tokens } from '../theme/tokens.stylex';
import type { ActionResult } from '../engine/types';
import { Icon } from './icons';

const Row = styled.button<{ selected: boolean }>`
  display: flex;
  align-items: center;
  gap: 11px;
  width: 100%;
  padding: 9px 12px;
  border-radius: 10px;
  text-align: left;
  background: ${(p) => (p.selected ? tokens.surfaceRaised : 'transparent')};
  transition: background 80ms ease;

  &:active {
    transform: scale(0.995);
  }

  /* bigger touch targets on coarse pointers */
  @media (hover: none) and (pointer: coarse) {
    padding: 12px;
  }
`;

/** Icon tile, like the circled transit-line badge in the reference. */
const Tile = styled.div<{ selected: boolean; copied: boolean }>`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  flex-shrink: 0;
  border-radius: ${tokens.radiusTile};
  background: ${(p) => (p.copied ? 'rgba(77, 171, 115, 0.18)' : p.selected ? tokens.accentSoft : tokens.surfaceRaised)};
  color: ${(p) => (p.copied ? tokens.green : p.selected ? tokens.accentText : tokens.textSecondary)};
  border: 1px solid ${tokens.border};
  transition: background 120ms ease, color 120ms ease;
`;

const Title = styled.div`
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 14px;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
`;

const Sub = styled.div`
  flex-shrink: 1;
  min-width: 0;
  max-width: 45%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 12px;
  color: ${tokens.textTertiary};
`;

const Keycap = styled.kbd`
  flex-shrink: 0;
  font-family: ${tokens.font};
  font-size: 11px;
  color: ${tokens.textSecondary};
  background: ${tokens.surfaceRaised};
  border: 1px solid ${tokens.borderStrong};
  border-bottom-width: 2px;
  border-radius: 5px;
  padding: 1px 6px;

  @media (hover: none) and (pointer: coarse) {
    display: none;
  }
`;

interface Props {
  result: ActionResult;
  selected: boolean;
  copied: boolean;
  index: number;
  onHover: (i: number) => void;
  onCopy: () => void;
}

export const ResultRow = memo(function ResultRow({ result, selected, copied, index, onHover, onCopy }: Props) {
  const ref = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (selected) ref.current?.scrollIntoView({ block: 'nearest' });
  }, [selected]);

  return (
    <Row
      ref={ref}
      selected={selected}
      onMouseMove={() => onHover(index)}
      onClick={onCopy}
      type="button"
    >
      <Tile selected={selected} copied={copied}>
        <Icon name={copied ? 'check' : result.icon} size={15} />
      </Tile>
      <Title>{result.title}</Title>
      {result.subtitle && <Sub>{result.subtitle}</Sub>}
      {selected && <Keycap>{copied ? '✓' : '↵'}</Keycap>}
    </Row>
  );
});
