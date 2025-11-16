const {
  Connection,
  Keypair,
  PublicKey,
  clusterApiUrl
} = require('@solana/web3.js');
const {
  getOrCreateAssociatedTokenAccount,
  transfer,
  TOKEN_PROGRAM_ID
} = require('@solana/spl-token');
const fs = require('fs');
const readline = require('readline');

// Create readline interface for user input
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

// Helper function to get user input
function askQuestion(question) {
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      resolve(answer);
    });
  });
}

async function transferTokens() {
  // Connect to devnet with alternative RPC endpoints
  let connection;
  const rpcEndpoints = [
    clusterApiUrl('devnet'),
    'https://api.devnet.solana.com',
    'https://devnet.solana.com',
    'https://rpc.ankr.com/solana_devnet'
  ];
  
  console.log('🔗 Connecting to Solana devnet...');
  
  // Try different RPC endpoints
  for (const endpoint of rpcEndpoints) {
    try {
      connection = new Connection(endpoint, 'confirmed');
      // Test the connection
      await connection.getLatestBlockhash();
      console.log(`✅ Connected to: ${endpoint}`);
      break;
    } catch (error) {
      console.log(`❌ Failed to connect to: ${endpoint}`);
      if (endpoint === rpcEndpoints[rpcEndpoints.length - 1]) {
        throw new Error('Failed to connect to any Solana RPC endpoint. Please check your internet connection.');
      }
    }
  }
  
  // Load wallet (sender)
  const secretKey = JSON.parse(fs.readFileSync('wallet.json', 'utf-8'));
  const sender = Keypair.fromSecretKey(Uint8Array.from(secretKey));
  
  // Load token info
  const tokenInfo = JSON.parse(fs.readFileSync('token-info.json', 'utf-8'));
  const mintAddress = new PublicKey(tokenInfo.mintAddress);
  const decimals = tokenInfo.decimals;
  
  console.log('🎯 Token Transfer Setup');
  console.log('======================');
  console.log('Token:', tokenInfo.name || 'Black Eyes');
  console.log('Symbol:', tokenInfo.symbol || 'Eyes');
  console.log('From Wallet:', sender.publicKey.toString());
  console.log();
  
  // Get recipient address from user input
  let recipientAddress;
  let transferAmount;
  
  try {
    // Ask for recipient address
    const recipientInput = await askQuestion('Enter recipient wallet address: ');
    
    if (!recipientInput || recipientInput.trim().length === 0) {
      throw new Error('Recipient address cannot be empty');
    }
    
    recipientAddress = new PublicKey(recipientInput.trim());
    console.log('✅ Valid recipient address provided');
    
    // Ask for transfer amount
    const amountInput = await askQuestion('Enter amount to transfer: ');
    transferAmount = parseFloat(amountInput);
    
    if (isNaN(transferAmount) || transferAmount <= 0) {
      throw new Error('Invalid transfer amount. Please enter a positive number.');
    }
    
    console.log('✅ Valid transfer amount provided');
    
  } catch (error) {
    console.error('❌ Error with input:', error.message);
    rl.close();
    return;
  }
  
  console.log('Transferring tokens...');
  console.log('Mint Address:', mintAddress.toString());
  console.log('From:', sender.publicKey.toString());
  console.log('To:', recipientAddress.toString());
  
  let senderTokenAccount, recipientTokenAccount;
  
  try {
    // Get sender's token account with retry logic
    console.log('\n🔍 Getting sender token account...');
    senderTokenAccount = await getOrCreateAssociatedTokenAccount(
      connection,
      sender,
      mintAddress,
      sender.publicKey
    );
    
    console.log('✅ Sender Token Account:', senderTokenAccount.address.toString());
    
    // Get or create recipient's token account
    console.log('\n🔍 Getting or creating recipient token account...');
    recipientTokenAccount = await getOrCreateAssociatedTokenAccount(
      connection,
      sender,              // Payer for creating account if needed
      mintAddress,
      recipientAddress
    );
    
    console.log('✅ Recipient Token Account:', recipientTokenAccount.address.toString());
  } catch (error) {
    console.error('❌ Error with token accounts:', error.message);
    console.log('\n💡 Troubleshooting tips:');
    console.log('1. Check your internet connection');
    console.log('2. Make sure you have SOL in your wallet for transaction fees');
    console.log('3. Try again in a few moments');
    rl.close();
    return;
  }
  
  // Calculate actual amount with decimals
  const actualAmount = transferAmount * Math.pow(10, decimals);
  
  console.log(`\nTransferring ${transferAmount.toLocaleString()} tokens...`);
  console.log('From:', sender.publicKey.toString());
  console.log('To:', recipientAddress.toString());
  
  // Transfer tokens with error handling
  try {
    console.log('\n💸 Executing transfer...');
    const signature = await transfer(
      connection,
      sender,                           // Payer
      senderTokenAccount.address,       // Source token account
      recipientTokenAccount.address,    // Destination token account
      sender.publicKey,                 // Owner of source account
      actualAmount                      // Amount
    );
    
    console.log('\n🎉 Transfer Successful!');
    console.log('Amount:', transferAmount.toLocaleString(), 'tokens');
    console.log('Transaction Signature:', signature);
    console.log('\nView on Solana Explorer:');
    console.log(`https://explorer.solana.com/tx/${signature}?cluster=devnet`);
    
  } catch (error) {
    console.error('❌ Transfer failed:', error.message);
    console.log('\n💡 Possible reasons:');
    console.log('1. Insufficient token balance');
    console.log('2. Insufficient SOL for transaction fees');
    console.log('3. Network connectivity issues');
    console.log('4. Invalid recipient address');
  }
  
  // Close readline interface
  rl.close();
}

transferTokens().catch((error) => {
  console.error('\n❌ Transfer script failed:', error.message);
  console.log('\n🔧 Quick fixes to try:');
  console.log('1. Check your internet connection');
  console.log('2. Make sure wallet.json and token-info.json exist');
  console.log('3. Ensure you have SOL in your wallet for fees');
  console.log('4. Try running the script again');
  process.exit(1);
});

