# Solana SPL Token Project 🪙

A complete toolkit for creating, managing, and transferring custom SPL tokens on Solana blockchain with professional metadata and logo support.

## 🚀 Features

- ✅ **Create Custom SPL Tokens** - Generate your own tokens with custom supply and decimals
- ✅ **Professional Metadata** - Upload logo and metadata to Arweave for permanent storage
- ✅ **Token Minting** - Mint tokens to any wallet address
- ✅ **Token Transfers** - Interactive transfer system with user input
- ✅ **Balance Checking** - Check token balances across wallets
- ✅ **Devnet Ready** - All scripts configured for Solana devnet testing

## 📁 Project Structure

```
📦 Solana SPL Token/
├── 📄 create-token.js       # Create new SPL token
├── 📄 upload-to-arweave.js  # Upload metadata and logo to Arweave
├── 📄 upload-metadata.js    # Attach metadata to token
├── 📄 mint-tokens.js        # Mint tokens to wallet
├── 📄 transfer-tokens.js    # Transfer tokens between wallets
├── 📄 check-balance.js      # Check token balances
├── 🖼️ eyes.jpg             # Token logo image
├── 📄 wallet.json          # Your wallet keypair (auto-generated)
├── 📄 token-info.json      # Token information (auto-generated)
├── 📄 token-metadata.json  # Metadata backup (auto-generated)
└── 📄 package.json         # Project dependencies
```

## 🛠️ Installation

### 1. Install Dependencies
```bash
npm install
```

### 2. Required Packages
The project uses these main dependencies:
- `@solana/web3.js` - Solana blockchain interaction
- `@solana/spl-token` - SPL token operations
- `@metaplex-foundation/mpl-token-metadata` - Token metadata
- `@irys/sdk` - Arweave uploads via Irys
- `bs58` - Base58 encoding

## 📋 Step-by-Step Usage

### Step 1: Create Your Token 🎯
```bash
node create-token.js
```
**What it does:**
- Creates a new wallet (if none exists) 
- Generates a new SPL token with 9 decimals
- Sets you as the mint authority
- Saves token info to `token-info.json`

**First time?** Get devnet SOL from [faucet.solana.com](https://faucet.solana.com)

### Step 2: Upload Logo & Metadata 🖼️
```bash
node upload-to-arweave.js
```
**What it does:**
- Uploads `eyes.jpg` as token logo to Arweave
- Creates complete metadata JSON following Metaplex standards  
- Uploads metadata to Arweave for permanent storage
- Returns metadata URI for token attachment

**Requirements:** 
- Make sure `eyes.jpg` exists (or replace with your logo)
- Wallet needs SOL for Arweave storage fees

### Step 3: Attach Metadata to Token 📄
```bash
node upload-metadata.js
```
**What it does:**
- Links the Arweave metadata to your SPL token
- Creates metadata account on Solana blockchain
- Makes your token displayable in wallets and DEX platforms

### Step 4: Mint Tokens 💰
```bash
node mint-tokens.js
```
**What it does:**
- Mints tokens to your wallet
- Default: 1,000,000 tokens
- Creates associated token account if needed

### Step 5: Transfer Tokens 💸
```bash
node transfer-tokens.js
```
**What it does:**
- Interactive prompts for recipient address and amount
- Transfers tokens between wallets
- Creates recipient token account if needed

### Step 6: Check Balances 👀
```bash
node check-balance.js
```
**What it does:**
- Displays token balance for any wallet address
- Shows both raw and formatted amounts

## 🎨 Customization

### Change Token Details
Edit these values in `create-token.js`:
```javascript
// Customize your token
const tokenName = "Your Token Name";
const tokenSymbol = "SYMBOL";
const decimals = 9; // Number of decimal places
```

### Change Token Logo
Replace `eyes.jpg` with your image file and update the path in `upload-to-arweave.js`:
```javascript
const logoPath = './your-logo.jpg';
```

### Change Mint Amount
Edit the amount in `mint-tokens.js`:
```javascript
const mintAmount = 1000000; // Your desired amount
```

## 📊 Example Token

This project creates a sample token called **"Black Eyes"** with:
- **Name:** Black Eyes
- **Symbol:** Eyes  
- **Description:** Undercode Black Eyes Suspend
- **Logo:** Eyes image stored on Arweave
- **Supply:** Customizable (default 1M tokens)
- **Decimals:** 9

## 🔧 Troubleshooting

### Common Issues:

**❌ "wallet.json not found"**
- Run `create-token.js` first to generate wallet

**❌ "Insufficient balance"** 
- Get devnet SOL from [faucet.solana.com](https://faucet.solana.com)

**❌ "Network connectivity errors"**
- Check internet connection
- Scripts use multiple RPC endpoints for reliability

**❌ "eyes.jpg not found"**
- Make sure logo image exists in project directory
- Or update the path in `upload-to-arweave.js`

**❌ "Non-base58 character"**
- Enter valid Solana wallet address
- Addresses should be 32-44 characters long

## 🌐 Networks

Currently configured for **Solana Devnet**:
- Free testing environment
- Get test SOL from faucet
- Perfect for development and testing

To switch to **Mainnet**:
1. Change `clusterApiUrl('devnet')` to `clusterApiUrl('mainnet-beta')`
2. Use real SOL (costs money!)
3. Update Irys network to `"node1"` for mainnet

## 💡 Tips

- **Start with devnet** - Test everything before mainnet
- **Keep wallet.json safe** - It contains your private key
- **Fund your wallet** - Need SOL for all transactions
- **Check explorer links** - Verify transactions on Solana Explorer
- **Save metadata URI** - You'll need it for DEX listings

## 🔗 Useful Links

- [Solana Explorer (Devnet)](https://explorer.solana.com/?cluster=devnet)
- [Solana Faucet](https://faucet.solana.com) 
- [Arweave Gateway](https://gateway.irys.xyz)
- [Metaplex Documentation](https://docs.metaplex.com)

## 📄 License

MIT License - Feel free to use for your projects!

---

**Made with ❤️ for the Solana ecosystem** 

Need help? Check the error messages - they include helpful troubleshooting tips! 🚀
