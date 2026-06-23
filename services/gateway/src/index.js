import { ApolloServer } from '@apollo/server';
import { expressMiddleware } from '@apollo/server/express4';
import { json } from 'body-parser';
import cors from 'cors';
import express from 'express';

const USER_SERVICE = process.env.USER_SERVICE_URL || 'http://user-service:3001';
const CART_SERVICE = process.env.CART_SERVICE_URL || 'http://cart-service:3002';

const typeDefs = `#graphql
  type Item {
    id: ID!
    title: String!
    price: Float!
    quantity: Int!
  }

  type CheckoutDetails {
    customerName: String!
    deliveryCity: String!
    items: [Item!]!
    total: Float!
  }

  type Query {
    checkout(userId: ID!, cartId: ID!): CheckoutDetails
  }
`;

const resolvers = {
  Query: {
    checkout: async (_, { userId, cartId }) => {
      const [userRes, cartRes] = await Promise.all([
        fetch(`${USER_SERVICE}/users/${userId}`),
        fetch(`${CART_SERVICE}/carts/${cartId}`),
      ]);

      if (!userRes.ok) throw new Error(`User Service: ${userRes.status}`);
      if (!cartRes.ok) throw new Error(`Cart Service: ${cartRes.status}`);

      const [user, cart] = await Promise.all([userRes.json(), cartRes.json()]);

      const total = cart.items.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
      );

      return {
        customerName: user.name,
        deliveryCity: user.address.city,
        items: cart.items,
        total,
      };
    },
  },
};

const app = express();
const server = new ApolloServer({ typeDefs, resolvers });
await server.start();

app.use('/graphql', cors(), json(), expressMiddleware(server));

app.listen(4000, () =>
  console.log('Gateway running on http://localhost:4000/graphql')
);
