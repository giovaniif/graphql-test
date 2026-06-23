export default function UserDelivery({ user }) {
  return (
    <div className="delivery-info">
      <h2>Entrega para</h2>
      <p className="delivery-name">{user.name}</p>
      <p className="delivery-city">{user.address.city}{user.address.state ? `, ${user.address.state}` : ''}</p>
    </div>
  );
}
