function formatBRL(value) {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export default function CartSummary({ cart, total: totalProp }) {
  const total = totalProp ?? cart.items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <div className="cart-summary">
      <h2>Resumo do Pedido</h2>
      <table className="cart-table">
        <thead>
          <tr>
            <th>Produto</th>
            <th>Qtd</th>
            <th>Preço unit.</th>
            <th>Subtotal</th>
          </tr>
        </thead>
        <tbody>
          {cart.items.map(item => (
            <tr key={item.id}>
              <td>{item.title}</td>
              <td>{item.quantity}</td>
              <td>{formatBRL(item.price)}</td>
              <td>{formatBRL(item.price * item.quantity)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <td colSpan={3} className="total-label">Total</td>
            <td className="total-value">{formatBRL(total)}</td>
          </tr>
        </tfoot>
      </table>
      <button className="confirm-btn">Confirmar Pedido</button>
    </div>
  );
}
