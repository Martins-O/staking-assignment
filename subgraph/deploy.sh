#!/bin/bash

# Staking Contract Subgraph Deployment Script

set -e

echo "🚀 Deploying Staking Contract Subgraph..."

# Check if graph CLI is installed
if ! command -v graph &> /dev/null; then
    echo "❌ Graph CLI not found. Installing..."
    npm install -g @graphprotocol/graph-cli
fi

# Install dependencies if node_modules doesn't exist
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
fi

echo "🔧 Generating types..."
npm run codegen

echo "🏗️ Building subgraph..."
npm run build

# Check if GRAPH_DEPLOY_KEY environment variable is set
if [ -z "$GRAPH_DEPLOY_KEY" ]; then
    echo "⚠️ GRAPH_DEPLOY_KEY environment variable not set."
    echo "Please set it with: export GRAPH_DEPLOY_KEY=your_deploy_key"
    echo "You can get this from The Graph Studio dashboard"
    exit 1
fi

# Try multiple deployment methods for compatibility
echo "🚀 Deploying to The Graph Studio..."

# Method 1: Try with --studio flag (newer versions)
if graph deploy --studio staking-subgraph --deploy-key $GRAPH_DEPLOY_KEY 2>/dev/null; then
    echo "✅ Deployed using --studio flag"
else
    echo "⚠️ --studio flag not supported, trying alternative method..."
    
    # Method 2: Use auth + deploy (older versions)
    echo "🔐 Authenticating first..."
    if graph auth $GRAPH_DEPLOY_KEY; then
        echo "🚀 Deploying subgraph..."
        graph deploy staking-subgraph --node https://api.studio.thegraph.com/deploy/ --ipfs https://api.thegraph.com/ipfs/api/v0
    else
        echo "❌ Authentication failed. Please check your deploy key."
        exit 1
    fi
fi

echo "✅ Subgraph deployed successfully!"
echo "📊 You can view your subgraph at: https://thegraph.com/studio/"