import { useRef, useState } from 'react';
import styled from '@emotion/styled';
import { observer } from 'mobx-react-lite';
import { tokens } from '../theme/tokens.stylex';
import { DEFAULTABLE } from '../engine/engines';
import { evalCalcLine } from '../engine/engine';
import { settingsStore } from '../store/SettingsStore';
import { paletteStore } from '../store/PaletteStore';
import { haptics } from '../utils/haptics';
import { Icon } from './icons';

/** Raycast-style pages rendered inside the palette, below the header row. */

const Body = styled.div`
  padding: 12px 14px 14px;
  max-height: min(420px, calc(100dvh - 220px));
  overflow-y: auto;
`;

const SectionLabel = styled.div`
  padding: 6px 2px;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: ${tokens.textTertiary};
`;

const OptionRow = styled.button<{ active?: boolean }>`
  display: flex;
  align-items: center;
  gap: 11px;
  width: 100%;
  padding: 10px 12px;
  border-radius: 10px;
  text-align: left;
  font-size: 14px;
  color: ${tokens.text};
  background: ${(p) => (p.active ? tokens.surfaceRaised : 'transparent')};

  &:active {
    transform: scale(0.995);
  }
`;

const Radio = styled.span<{ on: boolean }>`
  width: 16px;
  height: 16px;
  border-radius: 50%;
  border: 1.5px solid ${(p) => (p.on ? tokens.accent : tokens.borderStrong)};
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;

  &::after {
    content: '';
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: ${(p) => (p.on ? tokens.accent : 'transparent')};
  }
`;

const Hint = styled.p`
  margin: 10px 2px 0;
  font-size: 12px;
  color: ${tokens.textTertiary};
`;

export const SettingsPage = observer(function SettingsPage() {
  return (
    <Body>
      <SectionLabel>Default search engine</SectionLabel>
      {DEFAULTABLE.map((e) => (
        <OptionRow
          key={e.id}
          active={settingsStore.engine === e.id}
          onClick={() => {
            settingsStore.setEngine(e.id);
            haptics.tap();
          }}
        >
          <Radio on={settingsStore.engine === e.id} />
          {e.name}
          {settingsStore.engine === e.id && <span style={{ marginLeft: 'auto', fontSize: 11, color: 'var(--ab-muted, #6e6d6a)' }}>default</span>}
        </OptionRow>
      ))}
      <Hint>
        When a query has no smart answer, ↵ on the top web result opens this engine. Bangs always work too: !g, !ddg, !yt, !w, !gh, !so — or phrase it: “search dogs with duck”.
      </Hint>

      <SectionLabel style={{ marginTop: 14 }}>Feedback</SectionLabel>
      <OptionRow onClick={() => settingsStore.setHaptics(!settingsStore.hapticsEnabled)}>
        <Radio on={settingsStore.hapticsEnabled} />
        Haptic feedback on touch devices
      </OptionRow>

      <SectionLabel style={{ marginTop: 14 }}>Data</SectionLabel>
      <OptionRow
        onClick={() => {
          paletteStore.clearHistory();
          haptics.tap();
        }}
      >
        <Icon name="x" size={14} />
        Clear recent history
      </OptionRow>
    </Body>
  );
});

/* ---------------- calculator tape ---------------- */

const Tape = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
  margin-bottom: 10px;
`;

const TapeRow = styled.button`
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  width: 100%;
  padding: 7px 12px;
  border-radius: 9px;
  text-align: left;
  font-variant-numeric: tabular-nums;

  &:hover {
    background: ${tokens.surfaceRaised};
  }

  span {
    color: ${tokens.textSecondary};
    font-size: 13px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  b {
    color: ${tokens.text};
    font-size: 15px;
    font-weight: 650;
    flex-shrink: 0;
  }
`;

const CalcInput = styled.input`
  width: 100%;
  background: ${tokens.surfaceSunken};
  border: 1px solid ${tokens.borderStrong};
  border-radius: 10px;
  padding: 11px 14px;
  font-size: 16px;
  color: ${tokens.text};
  outline: none;
  caret-color: ${tokens.accent};
  font-variant-numeric: tabular-nums;

  &::placeholder {
    color: ${tokens.textTertiary};
  }
`;

export const CalcPage = observer(function CalcPage() {
  const [lines, setLines] = useState<{ expr: string; result: string }[]>([]);
  const [value, setValue] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const submit = () => {
    const expr = value.trim();
    if (!expr) return;
    const last = lines[lines.length - 1]?.result?.replace(/,/g, '');
    const withAns = last ? expr.replace(/\bans\b/gi, `(${last})`) : expr;
    const result = evalCalcLine(withAns);
    setLines((l) => [...l, { expr, result: result ?? '—' }]);
    setValue('');
  };

  return (
    <Body>
      <Tape>
        {lines.length === 0 && <Hint style={{ margin: '2px 2px 8px' }}>A running tape — every line is computed, “ans” reuses the last result. Click a row to copy it.</Hint>}
        {lines.map((l, i) => (
          <TapeRow
            key={i}
            onClick={() => {
              void navigator.clipboard.writeText(l.result);
              haptics.tap();
            }}
          >
            <span>{l.expr}</span>
            <b>= {l.result}</b>
          </TapeRow>
        ))}
      </Tape>
      <CalcInput
        ref={inputRef}
        autoFocus
        value={value}
        placeholder="2^10 / 4   ·   ans * 1.2   ·   sqrt 144"
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') submit();
        }}
        spellCheck={false}
        autoComplete="off"
      />
    </Body>
  );
});

/* ---------------- OCR scan ---------------- */

const Drop = styled.label<{ over: boolean }>`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 140px;
  border: 1.5px dashed ${(p) => (p.over ? tokens.accent : tokens.borderStrong)};
  border-radius: 12px;
  color: ${tokens.textSecondary};
  font-size: 13px;
  cursor: pointer;
  text-align: center;
  padding: 16px;
  transition: border-color 120ms ease;

  input {
    display: none;
  }

  svg {
    color: ${tokens.textTertiary};
  }
`;

const OcrText = styled.pre`
  font-family: ${tokens.mono};
  font-size: 12.5px;
  line-height: 1.55;
  color: ${tokens.text};
  background: ${tokens.surfaceSunken};
  border: 1px solid ${tokens.border};
  border-radius: 10px;
  padding: 12px;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  max-height: 140px;
  overflow-y: auto;
  margin: 12px 0;
`;

const ActionRow = styled.button`
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 10px 12px;
  border-radius: 10px;
  text-align: left;
  font-size: 14px;
  color: ${tokens.text};

  &:hover {
    background: ${tokens.surfaceRaised};
  }

  svg {
    color: ${tokens.accentText};
  }

  span {
    color: ${tokens.textTertiary};
    font-size: 12px;
    margin-left: auto;
  }
`;

type ScanState = { phase: 'idle' } | { phase: 'working'; progress: number } | { phase: 'done'; text: string } | { phase: 'error' };

export const ScanPage = observer(function ScanPage() {
  const [state, setState] = useState<ScanState>({ phase: 'idle' });
  const [over, setOver] = useState(false);

  const recognize = async (file: File) => {
    setState({ phase: 'working', progress: 0 });
    try {
      const { createWorker } = await import('tesseract.js');
      const worker = await createWorker('eng', 1, {
        logger: (m: any) => {
          if (m.status === 'recognizing text') setState({ phase: 'working', progress: m.progress });
        },
      });
      const { data } = await worker.recognize(file);
      await worker.terminate();
      setState({ phase: 'done', text: data.text.trim() });
      haptics.success();
    } catch {
      setState({ phase: 'error' });
    }
  };

  const onFiles = (files: FileList | null) => {
    const file = files?.[0];
    if (file && file.type.startsWith('image/')) void recognize(file);
  };

  // candidate expressions the engine can probably solve
  const candidates =
    state.phase === 'done'
      ? state.text
          .split('\n')
          .map((l) => l.trim())
          .filter((l) => l.length > 2 && l.length < 60 && /\d/.test(l) && /[+\-×x*/=%^]/.test(l))
          .slice(0, 4)
      : [];

  return (
    <Body
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        onFiles(e.dataTransfer.files);
      }}
      onPaste={(e) => onFiles(e.clipboardData.files)}
    >
      {state.phase !== 'done' && (
        <Drop over={over}>
          <input type="file" accept="image/*" onChange={(e) => onFiles(e.target.files)} />
          <Icon name="camera" size={22} />
          {state.phase === 'working'
            ? `Reading image… ${Math.round(state.progress * 100)}%`
            : state.phase === 'error'
              ? 'Could not read that image — try another'
              : 'Drop, paste or tap to choose an image — text is extracted right in your browser'}
        </Drop>
      )}

      {state.phase === 'done' && (
        <>
          <OcrText>{state.text || '(no text found)'}</OcrText>

          {candidates.map((c) => (
            <ActionRow
              key={c}
              onClick={() => {
                paletteStore.back();
                paletteStore.setQuery(c.replace(/[×x]/g, '*').replace(/=\s*$/, ''));
              }}
            >
              <Icon name="calculator" size={15} />
              Solve “{c}”
            </ActionRow>
          ))}

          <ActionRow
            onClick={() => {
              void navigator.clipboard.writeText(state.text);
              haptics.tap();
            }}
          >
            <Icon name="copy" size={15} />
            Copy extracted text
          </ActionRow>
          <ActionRow
            onClick={() => {
              paletteStore.back();
              paletteStore.setQuery(state.text.split('\n')[0]?.slice(0, 80) ?? '');
            }}
          >
            <Icon name="search" size={15} />
            Use as search query
          </ActionRow>
          <ActionRow onClick={() => setState({ phase: 'idle' })}>
            <Icon name="camera" size={15} />
            Scan another image
          </ActionRow>
        </>
      )}
    </Body>
  );
});
