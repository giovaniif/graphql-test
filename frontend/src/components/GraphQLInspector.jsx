import { useState } from 'react';

function formatBytes(bytes) {
  if (!bytes) return '—';
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(1)} KB`;
}

// Approximate REST totals from the Go service startup log
const REST_USER_BYTES = 5437;
const REST_CART_BYTES = 312;
const REST_TOTAL = REST_USER_BYTES + REST_CART_BYTES;

export default function GraphQLInspector({ responseBytes, data }) {
  const [expanded, setExpanded] = useState(false);
  const saving = responseBytes > 0
    ? (((REST_TOTAL - responseBytes) / REST_TOTAL) * 100).toFixed(1)
    : null;

  return (
    <aside className="inspector">
      <header className="inspector-header">
        <span className="inspector-title">Network Inspector</span>
        <span className="inspector-phase gql">Phase 2 — GraphQL</span>
      </header>

      <div className="inspector-stat">
        <span className="stat-label">API calls made</span>
        <span className="stat-value requests green">1</span>
      </div>

      <div className="inspector-service">
        <div className="service-name">
          <span className="method post">POST</span> /graphql
          <span className="service-lang">Apollo</span>
        </div>
        <div className="service-stats">
          <div className="stat-row">
            <span>Received</span>
            <strong>{formatBytes(responseBytes)}</strong>
          </div>
          <div className="stat-row">
            <span>Used by UI</span>
            <strong>{formatBytes(responseBytes)}</strong>
          </div>
          <div className="stat-row">
            <span>Efficiency</span>
            <span className="waste-badge waste-low">0% waste</span>
          </div>
        </div>

        <button className="expand-btn" onClick={() => setExpanded(v => !v)}>
          {expanded ? 'Hide' : 'Show'} response
        </button>
        {expanded && (
          <div className="payload-panels">
            <div className="payload-panel">
              <div className="panel-label">Received — no telemetryToken, no cpf, no address bloat</div>
              <pre className="payload-pre used">{JSON.stringify(data, null, 2)}</pre>
            </div>
          </div>
        )}
      </div>

      <div className="inspector-comparison">
        <div className="comparison-title">vs Phase 1 (REST)</div>
        <div className="comparison-row">
          <span>Requests</span>
          <span className="comparison-before">2</span>
          <span className="arrow">→</span>
          <span className="comparison-after">1</span>
        </div>
        <div className="comparison-row">
          <span>Total bytes</span>
          <span className="comparison-before">{formatBytes(REST_TOTAL)}</span>
          <span className="arrow">→</span>
          <span className="comparison-after">{formatBytes(responseBytes)}</span>
        </div>
        {saving && (
          <div className="comparison-saving">{saving}% less data transferred</div>
        )}
      </div>

      <div className="inspector-footer">
        cpf · telemetryToken · address · preferences · metadata — all stripped by the BFF
      </div>
    </aside>
  );
}
