import { ApolloClient, InMemoryCache, createHttpLink } from '@apollo/client/core';

// Replace with your actual subgraph endpoint once deployed
const SUBGRAPH_URL = process.env.NEXT_PUBLIC_SUBGRAPH_URL || 
  'https://api.studio.thegraph.com/query/your-subgraph-id/staking-subgraph/version/latest';

const httpLink = createHttpLink({
  uri: SUBGRAPH_URL,
});

export const apolloClient = new ApolloClient({
  link: httpLink,
  cache: new InMemoryCache({
    typePolicies: {
      User: {
        keyFields: ['id'],
      },
      Stake: {
        keyFields: ['id'],
      },
      Withdrawal: {
        keyFields: ['id'],
      },
      RewardClaim: {
        keyFields: ['id'],
      },
      DailyProtocolStats: {
        keyFields: ['id'],
      },
      HourlyProtocolStats: {
        keyFields: ['id'],
      },
    },
  }),
  defaultOptions: {
    watchQuery: {
      errorPolicy: 'all',
    },
    query: {
      errorPolicy: 'all',
    },
  },
});