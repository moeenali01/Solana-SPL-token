const {
  Connection,
  Keypair,
  PublicKey,
  clusterApiUrl
} = require('@solana/web3.js');
const {
  getOrCreateAssociatedTokenAccount,
  mintTo,
  TOKEN_PROGRAM_ID
} = require('@solana/spl-token');
const fs = require('fs');

async function mintTokens() {
  // Connect to devnet
  const connection = new Connection(clusterApiUrl('devnet'), 'confirmed');
  
  // Load wallet
  const secretKey = JSON.parse(fs.readFileSync('wallet.json', 'utf-8'));
  const payer = Keypair.fromSecretKey(Uint8Array.from(secretKey));
  
  // Load token info
  const tokenInfo = JSON.parse(fs.readFileSync('token-info.json', 'utf-8'));
  const mintAddress = new PublicKey(tokenInfo.mintAddress);
  const decimals = tokenInfo.decimals;
  
  console.log('Minting tokens...');
  console.log('Mint Address:', mintAddress.toString());
  console.log('Recipient:', payer.publicKey.toString());
  
  // Get or create associated token account for the recipient
  console.log('\nGetting or creating token account...');
  const tokenAccount = await getOrCreateAssociatedTokenAccount(
    connection,
    payer,              // Payer for the transaction
    mintAddress,        // Mint address
    payer.publicKey     // Owner of the token account
  );
  
  console.log('Token Account Address:', tokenAccount.address.toString());
  
  // Amount to mint (adjust based on your needs)
  const mintAmount = 1000000; // This will mint 1,000,000 tokens (with 9 decimals)
  const actualAmount = mintAmount * Math.pow(10, decimals);
  
  console.log(`\nMinting ${mintAmount.toLocaleString()} tokens...`);
  
  // Mint tokens to the token account
  const signature = await mintTo(
    connection,
    payer,                    // Payer
    mintAddress,              // Mint address
    tokenAccount.address,     // Destination token account
    payer.publicKey,          // Mint authority
    actualAmount              // Amount (in smallest units)
  );
  
  console.log('\n✅ Tokens Minted Successfully!');
  console.log('Amount:', mintAmount.toLocaleString(), 'tokens');
  console.log('Transaction Signature:', signature);
  console.log('Token Account:', tokenAccount.address.toString());
  console.log('\nView on Solana Explorer:');
  console.log(`https://explorer.solana.com/tx/${signature}?cluster=devnet`);
  
  // Save token account info
  if (!tokenInfo.tokenAccounts) {
    tokenInfo.tokenAccounts = [];
  }
  
  tokenInfo.tokenAccounts.push({
    owner: payer.publicKey.toString(),
    address: tokenAccount.address.toString(),
    mintedAmount: mintAmount,
    timestamp: new Date().toISOString()
  });
  
  fs.writeFileSync('token-info.json', JSON.stringify(tokenInfo, null, 2));
}

mintTokens().catch(console.error);
