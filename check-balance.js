const {
  Connection,
  PublicKey,
  clusterApiUrl
} = require('@solana/web3.js');
const {
  getAccount
} = require('@solana/spl-token');
const fs = require('fs');

async function checkBalance() {
  const connection = new Connection(clusterApiUrl('devnet'), 'confirmed');
  
  // Load token info
  const tokenInfo = JSON.parse(fs.readFileSync('token-info.json', 'utf-8'));
  
  console.log('Token Information:');
  console.log('==================');
  console.log('Mint Address:', tokenInfo.mintAddress);
  console.log('Name:', tokenInfo.metadata?.name || 'Not set');
  console.log('Symbol:', tokenInfo.metadata?.symbol || 'Not set');
  console.log('Decimals:', tokenInfo.decimals);
  
  if (tokenInfo.tokenAccounts && tokenInfo.tokenAccounts.length > 0) {
    console.log('\nToken Account Balances:');
    console.log('=======================');
    
    for (const accountInfo of tokenInfo.tokenAccounts) {
      try {
        const tokenAccountPubkey = new PublicKey(accountInfo.address);
        const accountData = await getAccount(connection, tokenAccountPubkey);
        
        const balance = Number(accountData.amount) / Math.pow(10, tokenInfo.decimals);
        
        console.log(`\nOwner: ${accountInfo.owner}`);
        console.log(`Account: ${accountInfo.address}`);
        console.log(`Balance: ${balance.toLocaleString()} tokens`);
      } catch (error) {
        console.log(`\nError fetching account ${accountInfo.address}:`, error.message);
      }
    }
  }
}

checkBalance().catch(console.error);
