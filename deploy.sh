#!/bin/bash

echo "🚀 StakeVault Deployment Script"
echo "================================"

# Check if we're in the right directory
if [ ! -f "foundry.toml" ]; then
    echo "❌ Please run this from the Staking directory"
    exit 1
fi

# Build contracts
echo "📦 Building contracts..."
forge build

if [ $? -ne 0 ]; then
    echo "❌ Build failed"
    exit 1
fi

echo "✅ Contracts built successfully"

# Check for environment variables
if [ -z "$PRIVATE_KEY" ]; then
    echo "⚠️  PRIVATE_KEY not set. Add it to .env file or export it:"
    echo "   export PRIVATE_KEY=your_private_key_here"
fi

if [ -z "$RPC_URL" ]; then
    echo "⚠️  RPC_URL not set. Using Sepolia default"
    export RPC_URL="https://sepolia.infura.io/v3/YOUR_INFURA_KEY"
fi

# Deploy options
echo ""
echo "Choose deployment option:"
echo "1) Sepolia Testnet (requires PRIVATE_KEY and RPC_URL)"
echo "2) Local Anvil (requires anvil running on localhost:8545)"
echo "3) Show deployment commands only"
echo ""
read -p "Enter choice (1-3): " choice

case $choice in
    1)
        echo "🌐 Deploying to Sepolia..."
        if [ -z "$PRIVATE_KEY" ]; then
            echo "❌ PRIVATE_KEY required for Sepolia deployment"
            exit 1
        fi
        forge script scripts/DeployScript.sol --rpc-url $RPC_URL --broadcast --private-key $PRIVATE_KEY
        ;;
    2)
        echo "🏠 Deploying to local Anvil..."
        forge script scripts/DeployLocal.s.sol --rpc-url http://localhost:8545 --broadcast
        ;;
    3)
        echo "📋 Deployment Commands:"
        echo ""
        echo "Sepolia:"
        echo "forge script scripts/DeployScript.sol --rpc-url \$RPC_URL --broadcast --private-key \$PRIVATE_KEY"
        echo ""
        echo "Local:"
        echo "forge script scripts/DeployLocal.s.sol --rpc-url http://localhost:8545 --broadcast"
        echo ""
        echo "Manual token deployment:"
        echo "cast send --rpc-url \$RPC_URL --private-key \$PRIVATE_KEY --create \$(forge inspect MockToken bytecode)"
        ;;
    *)
        echo "❌ Invalid choice"
        exit 1
        ;;
esac

echo ""
echo "📝 Next steps:"
echo "1. Copy the contract addresses from the output above"
echo "2. Update staking-view/.env.local with the addresses"
echo "3. Run: cd staking-view && pnpm dev"
echo "4. Get test tokens using the faucet() function"