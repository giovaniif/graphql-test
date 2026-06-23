import { Suspense, useState } from 'react';
import { graphql, loadQuery, usePreloadedQuery } from 'react-relay';
import environment, { getLastResponseBytes } from '../relay/environment.js';
import CartSummary from '../components/CartSummary.jsx';
import UserDelivery from '../components/UserDelivery.jsx';
import GraphQLInspector from '../components/GraphQLInspector.jsx';

const CheckoutQuery = graphql`
  query GraphQLCheckoutPageQuery($userId: ID!, $cartId: ID!) {
    checkout(userId: $userId, cartId: $cartId) {
      customerName
      deliveryCity
      items {
        id
        title
        price
        quantity
      }
      total
    }
  }
`;

function CheckoutContent({ queryRef }) {
  const data = usePreloadedQuery(CheckoutQuery, queryRef);
  const { checkout } = data;
  const responseBytes = getLastResponseBytes();

  const user = { name: checkout.customerName, address: { city: checkout.deliveryCity } };
  const cart = { items: checkout.items };

  return (
    <div className="page-body">
      <main className="checkout-main">
        <UserDelivery user={user} />
        <CartSummary cart={cart} total={checkout.total} />
      </main>
      <GraphQLInspector responseBytes={responseBytes} data={checkout} />
    </div>
  );
}

export default function GraphQLCheckoutPage({ userId, cartId }) {
  const [queryRef] = useState(() =>
    loadQuery(environment, CheckoutQuery, { userId, cartId })
  );

  return (
    <div className="page">
      <header className="page-header">
        <h1>Checkout</h1>
      </header>
      <Suspense
        fallback={
          <div className="page-loading">
            <div className="spinner" />
            <p>Carregando checkout...</p>
          </div>
        }
      >
        <CheckoutContent queryRef={queryRef} />
      </Suspense>
    </div>
  );
}
