# 🏦 Simple Staking dApp

A kid-friendly staking dApp interface that makes DeFi concepts easy to understand! Built with Next.js, TypeScript, Wagmi, and Viem.

## ✨ Features

- 🔌 **Easy Wallet Connection** - Connect with MetaMask, WalletConnect, and more
- 🏦 **Simple Staking** - Put your tokens in the "bank" and earn rewards
- 💸 **Flexible Withdrawals** - Take your money out when it's ready
- 🎁 **Reward Claiming** - Claim your bonus tokens anytime
- 🚨 **Emergency Withdrawals** - For real emergencies (with penalties)
- 👤 **User Dashboard** - See your money, rewards, and time left
- 🏛️ **Protocol Stats** - View total staked and current interest rates
- 📱 **Mobile Friendly** - Works great on phones and tablets

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ installed
- pnpm (recommended) or npm
- A Sepolia testnet wallet with some ETH for gas fees
- Your deployed staking contract address

### Installation

1. **Clone and install dependencies:**
   ```bash
   cd staking-view
   pnpm install
   ```

2. **Set up environment variables:**
   ```bash
   cp .env.local.example .env.local
   ```

3. **Edit `.env.local` with your details:**
   ```env
   # Get from https://cloud.walletconnect.com/
   NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=your_project_id_here
   
   # Your deployed staking contract address
   NEXT_PUBLIC_CONTRACT_ADDRESS=0x1234567890123456789012345678901234567890
   ```

4. **Start development server:**
   ```bash
   pnpm dev
   ```

5. **Open your browser:**
   Visit [http://localhost:3000](http://localhost:3000)

## 🔧 Configuration

### WalletConnect Project ID
1. Go to [WalletConnect Cloud](https://cloud.walletconnect.com/)
2. Create a new project
3. Copy the Project ID
4. Add it to your `.env.local` file

### Contract Address
1. Deploy your staking contract to Sepolia testnet
2. Copy the contract address
3. Add it to your `.env.local` file

## 🏗️ Project Structure

```
staking-view/
├── src/
│   ├── app/
│   │   ├── layout.tsx          # Root layout with providers
│   │   ├── page.tsx            # Main page
│   │   └── providers.tsx       # Web3 providers setup
│   ├── components/
│   │   ├── StakingInterface.tsx # Main interface with tabs
│   │   ├── UserStats.tsx       # User's staking info
│   │   ├── ProtocolStats.tsx   # Protocol-wide stats
│   │   ├── StakeForm.tsx       # Staking form
│   │   ├── WithdrawForm.tsx    # Withdrawal form
│   │   ├── ClaimRewards.tsx    # Rewards claiming
│   │   └── EmergencyWithdraw.tsx # Emergency withdrawal
│   └── lib/
│       └── web3.ts             # Web3 configuration & ABIs
├── .env.local.example          # Environment template
└── README.md                   # This file
```

## 🎨 Design Philosophy

This dApp is designed to be **kid-friendly** with:
- 🌈 **Bright, friendly colors**
- 😊 **Emoji icons everywhere**
- 📝 **Simple, clear language**
- 🎯 **Big, obvious buttons**
- 💡 **Helpful tips and explanations**
- ✅ **Clear success/error states**

We explain staking as "putting money in the bank" to make it relatable!

## 🛠️ Tech Stack

- **Frontend Framework:** Next.js 15 with App Router
- **Styling:** Tailwind CSS 4
- **Web3 Integration:** Wagmi v2 + Viem v2
- **Wallet Connection:** RainbowKit
- **State Management:** TanStack Query (React Query)
- **TypeScript:** Full type safety

## 📱 Contract Integration

The dApp integrates with these contract functions:

### Write Functions
- `stake(uint256 _amount)` - Stake tokens
- `withdraw(uint256 _amount)` - Withdraw staked tokens
- `claimRewards()` - Claim pending rewards
- `emergencyWithdraw()` - Emergency withdrawal with penalty

### Read Functions
- `getUserDetails(address _user)` - Get complete user info
- `getPendingRewards(address _user)` - Get pending rewards
- `getTimeUntilUnlock(address _user)` - Get unlock time remaining
- `totalStaked()` - Get total protocol staked amount
- `currentRewardRate()` - Get current APR

## 🌐 Deployment

### Deploy to Vercel

1. **Push to GitHub:**
   ```bash
   git add .
   git commit -m "Initial commit"
   git push origin main
   ```

2. **Deploy to Vercel:**
   - Go to [vercel.com](https://vercel.com)
   - Connect your GitHub repo
   - Add environment variables in Vercel dashboard
   - Deploy!

### Deploy to Netlify

1. **Build the app:**
   ```bash
   pnpm build
   ```

2. **Deploy to Netlify:**
   - Drag the `out/` folder to Netlify
   - Or connect via GitHub for auto-deployments

## 🧪 Testing

1. **Connect your wallet** to Sepolia testnet
2. **Get test tokens** from your contract or faucet
3. **Try staking** a small amount first
4. **Check your stats** update correctly
5. **Test claiming rewards** after some time
6. **Try withdrawing** when unlocked

## 🔐 Security Notes

- This is for educational purposes on testnet
- Always audit contracts before mainnet deployment
- Never input real private keys in development
- Use hardware wallets for significant amounts

## 🐛 Troubleshooting

### Common Issues

**"User rejected the request"**
- User declined transaction in wallet

**"Insufficient balance"**
- Not enough tokens or ETH for gas

**"Lock duration not met"**
- Tokens are still locked, wait or use emergency withdrawal

**Contract not found**
- Check contract address in `.env.local`
- Ensure you're on Sepolia network

## 🤝 Contributing

Feel free to submit issues and enhancement requests!

## 📄 License

MIT License - see LICENSE file for details

---

Built with ❤️ for the next generation of DeFi users!
