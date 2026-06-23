import { useState } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import environment from './relay/environment.js';
import CheckoutPage from './pages/CheckoutPage.jsx';
import GraphQLCheckoutPage from './pages/GraphQLCheckoutPage.jsx';

export default function App() {
  const [phase, setPhase] = useState('rest');

  return (
    <RelayEnvironmentProvider environment={environment}>
      <nav className="phase-nav">
        <button
          className={`phase-btn ${phase === 'rest' ? 'active' : ''}`}
          onClick={() => setPhase('rest')}
        >
          Phase 1 — REST
        </button>
        <button
          className={`phase-btn ${phase === 'graphql' ? 'active' : ''}`}
          onClick={() => setPhase('graphql')}
        >
          Phase 2 — GraphQL
        </button>
      </nav>
      {phase === 'rest'
        ? <CheckoutPage userId="u-1" cartId="c-1" />
        : <GraphQLCheckoutPage userId="u-1" cartId="c-1" />
      }
    </RelayEnvironmentProvider>
  );
}
