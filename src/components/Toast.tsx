import styled from '@emotion/styled';
import { keyframes } from '@emotion/react';
import { observer } from 'mobx-react-lite';
import { tokens } from '../theme/tokens.stylex';
import { paletteStore as store } from '../store/PaletteStore';
import { Icon } from './icons';

const rise = keyframes`
  from {
    opacity: 0;
    transform: translate(-50%, 8px) scale(0.97);
  }
`;

const Pill = styled.div`
  position: fixed;
  bottom: calc(36px + env(safe-area-inset-bottom));
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 9px 16px;
  background: ${tokens.surfaceRaised};
  border: 1px solid ${tokens.borderStrong};
  border-radius: ${tokens.radiusPill};
  font-size: 13px;
  font-weight: 550;
  color: ${tokens.text};
  box-shadow: ${tokens.shadowFloat};
  animation: ${rise} 140ms ${tokens.easeOut};
  z-index: 10;

  svg {
    color: ${tokens.green};
  }
`;

export const Toast = observer(function Toast() {
  if (!store.toast) return null;
  return (
    <Pill role="status">
      <Icon name="check" size={14} />
      {store.toast}
    </Pill>
  );
});
