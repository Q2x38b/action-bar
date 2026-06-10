import styled from '@emotion/styled';
import { tokens } from './theme/tokens.stylex';
import { GlobalStyles } from './theme/GlobalStyles';
import { Palette } from './components/Palette';
import { Toast } from './components/Toast';
import { Icon } from './components/icons';

const Stage = styled.div`
  min-height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-top: clamp(48px, 16dvh, 160px);
  padding-bottom: calc(48px + env(safe-area-inset-bottom));
  padding-left: env(safe-area-inset-left);
  padding-right: env(safe-area-inset-right);

  @media (max-width: 640px) {
    padding-top: clamp(20px, 8dvh, 64px);
  }
`;

const Brand = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 18px;
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.01em;
  color: ${tokens.textSecondary};
  user-select: none;

  svg {
    color: ${tokens.accent};
  }
`;

const Tagline = styled.p`
  margin: 26px 0 0;
  font-size: 12px;
  color: ${tokens.textTertiary};
  user-select: none;
`;

export default function App() {
  return (
    <>
      <GlobalStyles />
      <Stage>
        <Brand>
          <Icon name="sparkle" size={15} />
          Action Bar
        </Brand>
        <Palette />
        <Tagline>100% client-side · no backend, no accounts, no API keys</Tagline>
      </Stage>
      <Toast />
    </>
  );
}
