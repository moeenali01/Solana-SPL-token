const {
  Connection,
  Keypair,
  clusterApiUrl
} = require('@solana/web3.js');
const {
  createMint,
  TOKEN_PROGRAM_ID
} = require('@solana/spl-token');
const fs = require('fs');
const bs58 = require('bs58');

async function createToken() {
  // Connect to Solana devnet
  const connection = new Connection(clusterApiUrl('devnet'), 'confirmed');
  
  // Load or create wallet keypair
  let payer;
  try {
    // Try to load existing wallet
    const secretKey = JSON.parse(fs.readFileSync('wallet.json', 'utf-8'));
    payer = Keypair.fromSecretKey(Uint8Array.from(secretKey));
    console.log('Loaded existing wallet:', payer.publicKey.toString());
  } catch (error) {
    // Create new wallet if doesn't exist
    payer = Keypair.generate();
    fs.writeFileSync('wallet.json', JSON.stringify(Array.from(payer.secretKey)));
    console.log('Created new wallet:', payer.publicKey.toString());
    console.log('Please fund this wallet with devnet SOL from faucet.solana.com');
    console.log('Then run this script again.');
    return;
  }
  
  // Check balance
  const balance = await connection.getBalance(payer.publicKey);
  console.log(`Wallet balance: ${balance / 1e9} SOL`);
  
  if (balance < 0.1 * 1e9) {
    console.log('Insufficient balance. Please get devnet SOL from faucet.solana.com');
    return;
  }
  
  console.log('\nCreating token mint...');
  
  // Create the token mint
  // Parameters: connection, payer, mintAuthority, freezeAuthority, decimals
  const mint = await createMint(
    connection,
    payer,                    // Payer of the transaction
    payer.publicKey,          // Mint authority (who can mint tokens)
    payer.publicKey,          // Freeze authority (who can freeze token accounts)
    9                         // Decimals (9 is standard for fungible tokens)
  );
  
  console.log('\n✅ Token Created Successfully!');
  console.log('Mint Address:', mint.toString());
  console.log('Mint Authority:', payer.publicKey.toString());
  console.log('Decimals: 9');
  
  // Save mint address for future use
  const tokenData = {
    mintAddress: mint.toString(),
    mintAuthority: payer.publicKey.toString(),
    decimals: 9,
    createdAt: new Date().toISOString()
  };
  
  fs.writeFileSync('token-info.json', JSON.stringify(tokenData, null, 2));
  console.log('\nToken info saved to token-info.json');
  console.log('View on Solana Explorer:');
  console.log(`https://explorer.solana.com/address/${mint.toString()}?cluster=devnet`);
}

createToken().catch(console.error);
