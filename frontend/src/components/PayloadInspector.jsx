import { useState } from 'react';

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(1)} KB`;
}

function WasteBadge({ percent }) {
  const isHigh = percent > 50;
  return (
    <span className={`waste-badge ${isHigh ? 'waste-high' : 'waste-low'}`}>
      {percent}% waste
    </span>
  );
}

export default function PayloadInspector({ user, receivedBytes, requestCount }) {
  const [userExpanded, setUserExpanded] = useState(false);

  const usedUserFields = { name: user.name, city: user.address.city };
  const usedBytes = new TextEncoder().encode(JSON.stringify(usedUserFields)).length;
  const wastePercent = (
    ((receivedBytes.user - usedBytes) / receivedBytes.user) * 100
  ).toFixed(1);

  return (
    <aside className="inspector">
      <header className="inspector-header">
        <span className="inspector-title">Network Inspector</span>
        <span className="inspector-phase">Phase 1 — REST</span>
      </header>

      <div className="inspector-stat">
        <span className="stat-label">API calls made</span>
        <span className="stat-value requests">{requestCount}</span>
      </div>

      <div className="inspector-service">
        <div className="service-name">
          <span className="method">GET</span> /users/:id
          <span className="service-lang">Go</span>
        </div>
        <div className="service-stats">
          <div className="stat-row">
            <span>Received</span>
            <strong>{formatBytes(receivedBytes.user)}</strong>
          </div>
          <div className="stat-row">
            <span>Used by UI</span>
            <strong>{formatBytes(usedBytes)}</strong>
            <small className="used-fields">(name + city)</small>
          </div>
          <div className="stat-row">
            <span>Efficiency</span>
            <WasteBadge percent={wastePercent} />
          </div>
        </div>

        <button
          className="expand-btn"
          onClick={() => setUserExpanded(v => !v)}
        >
          {userExpanded ? 'Hide' : 'Show'} full response
        </button>

        {userExpanded && (
          <div className="payload-panels">
            <div className="payload-panel">
              <div className="panel-label">Received ({formatBytes(receivedBytes.user)})</div>
              <pre className="payload-pre">{JSON.stringify(user, null, 2)}</pre>
            </div>
            <div className="payload-panel">
              <div className="panel-label">Used ({formatBytes(usedBytes)})</div>
              <pre className="payload-pre used">{JSON.stringify(usedUserFields, null, 2)}</pre>
            </div>
          </div>
        )}
      </div>

      <div className="inspector-service">
        <div className="service-name">
          <span className="method">GET</span> /carts/:id
          <span className="service-lang">Python</span>
        </div>
        <div className="service-stats">
          <div className="stat-row">
            <span>Received</span>
            <strong>{formatBytes(receivedBytes.cart)}</strong>
          </div>
          <div className="stat-row">
            <span>Used by UI</span>
            <strong>{formatBytes(receivedBytes.cart)}</strong>
          </div>
          <div className="stat-row">
            <span>Efficiency</span>
            <WasteBadge percent="0.0" />
          </div>
        </div>
      </div>

      <div className="inspector-footer">
        Open DevTools → Network to see the 2 separate requests
      </div>
    </aside>
  );
}
