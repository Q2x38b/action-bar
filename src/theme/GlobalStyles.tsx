import { Global, css } from '@emotion/react';
import { tokens } from './tokens.stylex';

export function GlobalStyles() {
  return (
    <Global
      styles={css`
        *,
        *::before,
        *::after {
          box-sizing: border-box;
        }

        html,
        body,
        #root {
          height: 100%;
        }

        html,
        body {
          overscroll-behavior: none;
        }

        body {
          margin: 0;
          background: ${tokens.bg};
          color: ${tokens.text};
          font-family: ${tokens.font};
          font-size: 15px;
          line-height: 1.45;
          -webkit-font-smoothing: antialiased;
          text-rendering: optimizeLegibility;
        }

        ::selection {
          background: ${tokens.accentSoft};
          color: ${tokens.text};
        }

        input,
        button {
          font-family: inherit;
        }

        button {
          cursor: pointer;
          border: none;
          background: none;
          color: inherit;
          padding: 0;
        }

        /* slim, quiet scrollbars */
        ::-webkit-scrollbar {
          width: 8px;
        }
        ::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.12);
          border-radius: 4px;
        }
        ::-webkit-scrollbar-track {
          background: transparent;
        }

        @media (prefers-reduced-motion: reduce) {
          *,
          *::before,
          *::after {
            animation-duration: 0.01ms !important;
            transition-duration: 0.01ms !important;
          }
        }
      `}
    />
  );
}
