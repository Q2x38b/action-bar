import { useEffect, useRef, useState } from 'react';
import styled from '@emotion/styled';
import { keyframes } from '@emotion/react';
import { observer } from 'mobx-react-lite';
import { tokens } from '../theme/tokens.stylex';
import { paletteStore as store } from '../store/PaletteStore';
import { haptics } from '../utils/haptics';
import { ResultRow } from './ResultRow';
import { HeroCard } from './HeroCard';
import { SettingsPage, CalcPage, ScanPage } from './Pages';
import { Icon } from './icons';

const chipEnter = keyframes`
  from {
    opacity: 0;
    transform: translateY(4px) scale(0.97);
  }
`;

const Wrap = styled.div`
  width: min(680px, calc(100vw - 32px));
`;

/** Detected-intent chips above the bar — the "brief.pdf / cloud.png" quirk. */
const ChipRow = styled.div`
  display: flex;
  gap: 8px;
  height: 34px;
  align-items: flex-end;
  padding: 0 4px 8px;
`;

const Chip = styled.div`
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 5px 12px;
  background: ${tokens.surface};
  border: 1px solid ${tokens.border};
  border-radius: ${tokens.radiusPill};
  font-size: 12px;
  font-weight: 550;
  color: ${tokens.textSecondary};
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.25);
  animation: ${chipEnter} 140ms ${tokens.easeOut};

  svg {
    color: ${tokens.accentText};
  }
`;

const Bar = styled.div`
  background: ${tokens.surface};
  border: 1px solid ${tokens.borderStrong};
  border-radius: ${tokens.radiusBar};
  box-shadow: ${tokens.shadowFloat};
  overflow: hidden;
`;

const InputRow = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px 18px;

  > svg {
    color: ${tokens.textTertiary};
    flex-shrink: 0;
  }
`;

const Input = styled.input`
  flex: 1;
  min-width: 0;
  background: none;
  border: none;
  outline: none;
  color: ${tokens.text};
  font-size: 17px;
  font-weight: 450;
  caret-color: ${tokens.accent};

  &::placeholder {
    color: ${tokens.textTertiary};
  }
`;

const shimmer = keyframes`
  to {
    background-position: -200% center;
  }
`;

const Thinking = styled.span`
  flex-shrink: 0;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  background: linear-gradient(90deg, ${tokens.textTertiary} 40%, ${tokens.text} 50%, ${tokens.textTertiary} 60%);
  background-size: 200% auto;
  background-clip: text;
  -webkit-background-clip: text;
  color: transparent;
  animation: ${shimmer} 1.2s linear infinite;
`;

const Keycap = styled.kbd`
  flex-shrink: 0;
  font-family: ${tokens.font};
  font-size: 11px;
  font-weight: 550;
  color: ${tokens.textSecondary};
  background: ${tokens.surfaceRaised};
  border: 1px solid ${tokens.borderStrong};
  border-bottom-width: 2px;
  border-radius: 6px;
  padding: 3px 7px;

  @media (hover: none) and (pointer: coarse) {
    display: none;
  }
`;

const Panel = styled.div`
  border-top: 1px solid ${tokens.border};
`;

const List = styled.div`
  padding: 6px 8px;
  /* stays visible above mobile virtual keyboards (interactive-widget=resizes-content) */
  max-height: min(336px, calc(100dvh - 270px));
  overflow-y: auto;
`;

const SectionLabel = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 12px 4px;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: ${tokens.textTertiary};

  button {
    font-size: 11px;
    color: ${tokens.textTertiary};
    text-transform: none;
    letter-spacing: normal;

    &:hover {
      color: ${tokens.textSecondary};
    }
  }
`;

const Footer = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 9px 16px;
  border-top: 1px solid ${tokens.border};
  background: ${tokens.surfaceSunken};
`;

/** Transit-style route dots tracking the selected row. */
const RouteDots = styled.div`
  display: flex;
  align-items: center;
  gap: 5px;
`;

const Dot = styled.div<{ active: boolean }>`
  width: ${(p) => (p.active ? 16 : 5)}px;
  height: 5px;
  border-radius: 3px;
  background: ${(p) => (p.active ? tokens.accent : 'rgba(255,255,255,0.16)')};
  transition: width 160ms ${tokens.easeOut}, background 160ms ease;
`;

const Hints = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 11px;
  color: ${tokens.textTertiary};

  span {
    display: flex;
    align-items: center;
    gap: 5px;
  }

  /* keyboard hints mean nothing on touch screens */
  @media (hover: none) and (pointer: coarse) {
    display: none;
  }
`;

const TouchHint = styled.div`
  display: none;
  font-size: 11px;
  color: ${tokens.textTertiary};

  @media (hover: none) and (pointer: coarse) {
    display: block;
  }
`;

const InputWrap = styled.div`
  position: relative;
  flex: 1;
  min-width: 0;
  display: flex;
`;

const ghostIn = keyframes`
  from {
    opacity: 0;
    transform: translateY(5px);
    filter: blur(3px);
  }
`;

/** Cycling example hint shown inside the bar while it's empty. */
const Ghost = styled.div`
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  gap: 6px;
  pointer-events: none;
  overflow: hidden;
  white-space: nowrap;
  font-size: 17px;
  font-weight: 450;
  color: ${tokens.textTertiary};
  animation: ${ghostIn} 220ms ${tokens.easeOut};

  em {
    font-style: normal;
    color: ${tokens.textSecondary};
  }
`;

const SuggestionChip = styled.button`
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 6px 12px;
  background: ${tokens.surfaceRaised};
  border: 1px solid ${tokens.border};
  border-radius: ${tokens.radiusPill};
  font-size: 12.5px;
  color: ${tokens.textSecondary};
  transition: border-color 120ms ease, color 120ms ease, transform 120ms ${tokens.easeOut};

  svg {
    color: ${tokens.textTertiary};
  }

  @media (hover: hover) and (pointer: fine) {
    &:hover {
      border-color: ${tokens.borderStrong};
      color: ${tokens.text};
    }
  }

  &:active {
    transform: scale(0.97);
  }
`;

const EXAMPLES = [
  '18% tip on 86.40',
  '5 km + 3 mi',
  'time in tokyo',
  'weather in lisbon',
  '2x + 5 = 17',
  'timer 10 min',
  '678 eur in swiss francs',
  'split 184.50 between 5 with 20% tip',
  'git undo last commit',
  'translate hello to french',
  'contrast #fff on #ff6b1a',
  'qr https://example.com',
  'mortgage 300k at 6% for 30 years',
  'days until christmas',
  'synonyms happy',
  '!yt lofi beats',
];

const PAGE_TITLES: Record<string, string> = {
  settings: 'Settings',
  calc: 'Calculator',
  scan: 'Scan Image (OCR)',
};

const BackBtn = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border-radius: 9px;
  color: ${tokens.textSecondary};
  background: ${tokens.surfaceRaised};
  border: 1px solid ${tokens.border};

  &:active {
    transform: scale(0.94);
  }
`;

const PageTitle = styled.div`
  flex: 1;
  font-size: 15px;
  font-weight: 600;
`;

const MicBtn = styled.button<{ listening: boolean }>`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  flex-shrink: 0;
  border-radius: 9px;
  color: ${(p) => (p.listening ? '#fff' : tokens.textTertiary)};
  background: ${(p) => (p.listening ? tokens.accent : 'transparent')};
  transition: background 120ms ease, color 120ms ease;

  &:active {
    transform: scale(0.94);
  }
`;

export const Palette = observer(function Palette() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [exampleIdx, setExampleIdx] = useState(0);
  const [listening, setListening] = useState(false);
  const recogRef = useRef<any>(null);

  useEffect(() => {
    const t = setInterval(() => setExampleIdx((i) => (i + 1) % EXAMPLES.length), 3200);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        store.back();
        inputRef.current?.focus();
        inputRef.current?.select();
        return;
      }
      if (e.key === 'Escape' && store.page !== 'search') {
        e.preventDefault();
        store.back();
        inputRef.current?.focus();
        return;
      }
      // any printable key refocuses the bar, Spotlight-style (main page only)
      if (
        store.page === 'search' &&
        document.activeElement !== inputRef.current &&
        e.key.length === 1 &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        !(document.activeElement instanceof HTMLInputElement) &&
        !(document.activeElement instanceof HTMLTextAreaElement)
      ) {
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const SpeechRec =
    typeof window !== 'undefined' ? (window as any).SpeechRecognition ?? (window as any).webkitSpeechRecognition : null;

  const toggleMic = () => {
    if (listening) {
      recogRef.current?.stop();
      return;
    }
    const rec = new SpeechRec();
    recogRef.current = rec;
    rec.lang = 'en-US';
    rec.interimResults = true;
    rec.onresult = (e: any) => {
      const transcript = Array.from(e.results)
        .map((r: any) => r[0].transcript)
        .join('')
        .trim();
      store.setQuery(transcript);
    };
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    setListening(true);
    haptics.tap();
    rec.start();
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        store.moveSelection(1);
        break;
      case 'ArrowUp':
        e.preventDefault();
        store.moveSelection(-1);
        break;
      case 'n':
        if (e.ctrlKey) {
          e.preventDefault();
          store.moveSelection(1);
        }
        break;
      case 'p':
        if (e.ctrlKey) {
          e.preventDefault();
          store.moveSelection(-1);
        }
        break;
      case 'Tab':
        e.preventDefault();
        store.moveSelection(e.shiftKey ? -1 : 1);
        break;
      case 'Enter':
        e.preventDefault();
        if (e.metaKey || e.ctrlKey) store.openSelected();
        else void store.copySelected();
        break;
      case 'Escape':
        e.preventDefault();
        if (store.query) store.clear();
        else inputRef.current?.blur();
        break;
    }
  };

  const hero = store.selected?.hero ?? (store.selectedIndex === 0 ? store.results[0]?.hero : undefined);
  const showEmptyState = !store.query.trim();

  if (store.page !== 'search') {
    return (
      <Wrap>
        <ChipRow />
        <Bar>
          <InputRow>
            <BackBtn onClick={() => store.back()} aria-label="Back">
              <Icon name="chevronLeft" size={15} />
            </BackBtn>
            <PageTitle>{PAGE_TITLES[store.page]}</PageTitle>
            <Keycap>esc</Keycap>
          </InputRow>
          <Panel>
            {store.page === 'settings' && <SettingsPage />}
            {store.page === 'calc' && <CalcPage />}
            {store.page === 'scan' && <ScanPage />}
          </Panel>
        </Bar>
      </Wrap>
    );
  }

  return (
    <Wrap>
      <ChipRow>
        {store.intents.map((intent) => (
          <Chip key={intent.label}>
            <Icon name={intent.icon} size={12} />
            {intent.label}
          </Chip>
        ))}
      </ChipRow>

      <Bar>
        <InputRow>
          <Icon name="search" size={19} />
          <InputWrap>
            <Input
              ref={inputRef}
              value={store.query}
              onChange={(e) => store.setQuery(e.target.value)}
              onKeyDown={onKeyDown}
              placeholder=""
              spellCheck={false}
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              aria-label="Action bar"
            />
            {!store.query && (
              <Ghost key={exampleIdx} aria-hidden>
                Ask anything — try&nbsp;<em>{EXAMPLES[exampleIdx]}</em>
              </Ghost>
            )}
          </InputWrap>
          {store.asyncPending && <Thinking>thinking</Thinking>}
          {SpeechRec && (
            <MicBtn listening={listening} onClick={toggleMic} aria-label="Voice input">
              <Icon name="mic" size={15} />
            </MicBtn>
          )}
          <Keycap>{store.query ? 'esc' : '⌘K'}</Keycap>
        </InputRow>

        {showEmptyState && store.history.length > 0 && (
          <Panel>
            <SectionLabel>
              Recent
              <button onClick={store.clearHistory}>clear</button>
            </SectionLabel>
            <List style={{ maxHeight: 190, paddingTop: 0 }}>
              {store.history.map((h) => (
                <SuggestionChip
                  key={h.at}
                  style={{ width: '100%', borderRadius: 10, marginBottom: 2, border: 'none' }}
                  onClick={() => {
                    haptics.tap();
                    store.setQuery(h.query);
                    inputRef.current?.focus();
                  }}
                >
                  <Icon name="history" size={13} />
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {h.query}
                  </span>
                </SuggestionChip>
              ))}
            </List>
          </Panel>
        )}

        {!showEmptyState && store.hasResults && (
          <Panel>
            {hero && <HeroCard hero={hero} key={store.selected?.id} />}
            <List>
              {store.results.map((r, i) => (
                <ResultRow
                  key={r.id}
                  result={r}
                  index={i}
                  selected={i === store.selectedIndex}
                  copied={store.copiedId === r.id}
                  onHover={store.selectIndex}
                  onCopy={() => {
                    store.selectIndex(i);
                    void store.copySelected();
                  }}
                />
              ))}
            </List>
            <Footer>
              <RouteDots>
                {store.results.slice(0, 14).map((r, i) => (
                  <Dot key={r.id} active={i === store.selectedIndex} />
                ))}
              </RouteDots>
              <Hints>
                <span>
                  <Keycap>↑↓</Keycap> navigate
                </span>
                <span>
                  <Keycap>↵</Keycap> copy
                </span>
                <span>
                  <Keycap>⌘↵</Keycap> open
                </span>
              </Hints>
              <TouchHint>tap to copy</TouchHint>
            </Footer>
          </Panel>
        )}
      </Bar>
    </Wrap>
  );
});
