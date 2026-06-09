export const typeDefs = `#graphql
  type AuthPayload {
    token: String!
    email: String!
  }

  type Mutation {
    signup(email: String!, password: String!): AuthPayload!
    login(email: String!, password: String!): AuthPayload!
  }

  type Query {
    _empty: String
  }
`;
