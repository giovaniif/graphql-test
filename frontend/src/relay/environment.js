import { Environment, Network, RecordSource, Store } from 'relay-runtime';

function withProtocol(url) {
  if (!url.startsWith('http://') && !url.startsWith('https://')) return `http://${url}`;
  return url;
}

const GATEWAY_URL = withProtocol(import.meta.env.VITE_GATEWAY_URL || 'localhost:4000');

let lastResponseBytes = 0;

export function getLastResponseBytes() {
  return lastResponseBytes;
}

async function fetchFn(request, variables) {
  const res = await fetch(`${GATEWAY_URL}/graphql`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query: request.text, variables }),
  });
  const text = await res.text();
  lastResponseBytes = new TextEncoder().encode(text).length;
  return JSON.parse(text);
}

const environment = new Environment({
  network: Network.create(fetchFn),
  store: new Store(new RecordSource()),
});

export default environment;
