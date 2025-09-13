# 🚀 Subgraph Deployment Guide

## ✅ Build Status
- ✅ Dependencies installed
- ✅ Types generated successfully  
- ✅ Subgraph compiled without errors
- ✅ Ready for deployment!

## 📋 Next Steps to Deploy

### 1. **Get Your Graph Studio Deploy Key**

1. Visit [The Graph Studio](https://thegraph.com/studio/)
2. Connect your wallet (same one that deployed the contract)
3. Click **"Create a Subgraph"**
4. Name it: `staking-subgraph` 
5. Select network: **Sepolia**
6. Copy your **deploy key** from the dashboard

### 2. **Deploy Using Automated Script**

```bash
# Navigate to subgraph directory
cd /home/martins.web3/Staking/subgraph

# Set your deploy key (replace with your actual key)
export GRAPH_DEPLOY_KEY=your-32-character-deploy-key-here

# Run deployment script
./deploy.sh
```

### 3. **Manual Deployment** (Alternative)

```bash
# Authenticate with The Graph Studio
graph auth --studio your-deploy-key-here

# Deploy the subgraph
npm run deploy
```

## 🔧 **Current Configuration**

- **Contract Address**: `0x08895fa83481dfd002d602d423133f22591c25ff`
- **Network**: Sepolia Testnet
- **Start Block**: `9158360` (deployment block)
- **Events Tracked**: All staking contract events

## 📊 **What Gets Indexed**

- ✅ Stake transactions
- ✅ Withdrawals 
- ✅ Reward claims
- ✅ Emergency withdrawals
- ✅ APR rate changes
- ✅ Protocol initialization
- ✅ Pause/unpause events
- ✅ Token recovery events

## 🕐 **After Deployment**

1. **Check Indexing Progress**
   - View your subgraph in The Graph Studio
   - Monitor sync status and any errors
   - Wait for initial indexing to complete

2. **Get Your Subgraph URL**
   - Copy the Query URL from studio dashboard
   - Format: `https://api.studio.thegraph.com/query/your-id/staking-subgraph/version/latest`

3. **Update Frontend Environment**
   ```bash
   # Update staking-view/.env.local
   NEXT_PUBLIC_SUBGRAPH_URL=your-subgraph-query-url
   ```

## 🎯 **Verification**

Once deployed and indexed:
1. Query your subgraph in The Graph Studio playground
2. Test some basic queries:
   ```graphql
   {
     stakingProtocol(id: "staking-protocol") {
       totalStaked
       currentRewardRate
       totalUsers
     }
   }
   ```
3. Check that frontend analytics load with real data

## 🆘 **Troubleshooting**

- **Authentication Issues**: Make sure your deploy key is correct
- **Build Failures**: Run `npm run codegen` and `npm run build` again
- **Indexing Errors**: Check contract address and start block in `subgraph.yaml`
- **No Data**: Ensure your contract has some transactions after the start block

## 📞 **Support**

If you encounter issues:
1. Check The Graph Studio logs for specific errors
2. Verify contract deployment and transaction history
3. Ensure all events are emitted correctly from your contract

---

**Ready to deploy!** 🚀 Just get your deploy key from The Graph Studio and run the deployment script.