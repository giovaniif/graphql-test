import { useCheckoutData } from '../hooks/useCheckoutData.js';
import UserDelivery from '../components/UserDelivery.jsx';
import CartSummary from '../components/CartSummary.jsx';
import PayloadInspector from '../components/PayloadInspector.jsx';

export default function CheckoutPage({ userId, cartId }) {
  const { user, cart, loading, error, requestCount, receivedBytes } =
    useCheckoutData(userId, cartId);

  if (loading) {
    return (
      <div className="page-loading">
        <div className="spinner" />
        <p>Carregando checkout...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-error">
        <h2>Erro ao carregar dados</h2>
        <p>{error}</p>
        <p className="error-hint">
          Verifique se os serviços estão rodando e se as URLs em <code>.env</code> estão corretas.
        </p>
      </div>
    );
  }

  return (
    <div className="page">
      <header className="page-header">
        <h1>Checkout</h1>
      </header>

      <div className="page-body">
        <main className="checkout-main">
          <UserDelivery user={user} />
          <CartSummary cart={cart} />
        </main>

        <PayloadInspector
          user={user}
          receivedBytes={receivedBytes}
          requestCount={requestCount}
        />
      </div>
    </div>
  );
}
