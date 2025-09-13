# 📋 Manual Subgraph Deployment Guide

## 🔧 Current Status
- ✅ Subgraph built successfully 
- ✅ All types generated
- ✅ Ready for deployment
- ⚠️ CLI version compatibility issues detected

## 🚀 Deployment Options

### Option 1: Automated Script (Try First)
```bash
cd /home/martins.web3/Staking/subgraph

# Set your deploy key from The Graph Studio
export GRAPH_DEPLOY_KEY=your-32-character-deploy-key

# Run deployment script (handles compatibility)
./deploy.sh
```

### Option 2: Manual Deployment Steps

1. **Authenticate with Graph CLI**
   ```bash
   cd /home/martins.web3/Staking/subgraph
   graph auth your-deploy-key-here
   ```

2. **Deploy using direct command**
   ```bash
   # Try this first (modern approach)
   graph deploy --studio staking-subgraph
   
   # OR if that fails (legacy approach)
   graph deploy staking-subgraph \
     --node https://api.studio.thegraph.com/deploy/ \
     --ipfs https://api.thegraph.com/ipfs/api/v0
   ```

### Option 3: The Graph Studio Web Interface

1. Visit [The Graph Studio](https://thegraph.com/studio/)
2. Create a new subgraph named `staking-subgraph`
3. Follow the CLI commands shown in the studio
4. Upload your built subgraph from the `/build` directory

## 📊 Expected Deployment Flow

1. **Authentication** ✅
2. **IPFS Upload** - Uploads subgraph to IPFS
3. **Deployment** - Registers subgraph with The Graph
4. **Indexing Start** - Begins processing from block 9158360
5. **Sync Complete** - Ready to query

## ✅ Verify Deployment

After deployment, check:
1. **The Graph Studio Dashboard** - Shows indexing progress
2. **No Sync Errors** - Check logs for any issues
3. **GraphQL Playground** - Test queries work
4. **Block Progress** - Should be syncing from block 9158360

## 📋 Troubleshooting

### Common Issues & Solutions

**"Authentication failed"**
- Verify your deploy key is correct
- Get a fresh key from The Graph Studio

**"Deploy key not found"**
- Make sure you created the subgraph in Studio first
- Check you're using the right Graph CLI version

**"Build not found"**
- Run `npm run build` again
- Check `/build` directory exists with compiled files

**"Network not supported"**
- Verify contract is on Sepolia (our config)
- Check contract address is correct

## 🔄 Alternative: Update CLI Version

If you continue having issues:
```bash
# Update to latest Graph CLI
npm install -g @graphprotocol/graph-cli@latest

# Re-run deployment
cd /home/martins.web3/Staking/subgraph
./deploy.sh
```

## 📞 Next Steps After Successful Deployment

1. **Copy your subgraph URL** from The Graph Studio
2. **Update frontend environment**:
   ```bash
   # In staking-view/.env.local
   NEXT_PUBLIC_SUBGRAPH_URL=your-subgraph-endpoint
   ```
3. **Test the integration** - Run frontend and verify analytics work

---

Your subgraph is ready! Choose the deployment method that works best for your setup. 🚀