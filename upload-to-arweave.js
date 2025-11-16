const Irys = require('@irys/sdk').default;
const fs = require('fs');
const path = require('path');
const { Keypair, PublicKey } = require('@solana/web3.js');
const { encode } = require('bs58').default;

/**
 * Initialize Irys client for uploading to Arweave
 * 
 * Irys (formerly Bundlr) is a Layer 2 solution for Arweave that:
 * - Provides instant uploads (vs waiting for Arweave block confirmation)
 * - Bundles multiple uploads together for efficiency
 * - Supports multiple cryptocurrencies for payment
 * 
 * The data is immediately available and permanently stored on Arweave
 */
async function getIrysUploader() {
  // Load wallet from wallet.json file
  let wallet;
  try {
    const secretKey = JSON.parse(fs.readFileSync('wallet.json', 'utf-8'));
    wallet = Keypair.fromSecretKey(Uint8Array.from(secretKey));
    console.log('Loaded wallet:', wallet.publicKey.toString());
  } catch (error) {
    throw new Error('wallet.json file not found. Please create a wallet first by running create-token.js');
  }
  
  // Convert secret key to base58 for Irys
  const privateKeyBase58 = encode(wallet.secretKey);
  
  /**
   * Create Irys instance
   * 
   * Parameters:
   * @param network - Irys node URL (devnet or mainnet)
   * @param token - Which cryptocurrency to use for payment
   * @param key - Private key in base58 format for Solana
   * @param config - Additional configuration
   */
  const irys = new Irys({
    network: "devnet", // Use "node1" for mainnet: https://node1.irys.xyz
    token: "solana",   // Pay with SOL
    key: privateKeyBase58, // Base58 encoded private key
    config: {
      providerUrl: "https://api.devnet.solana.com" // Solana RPC endpoint
    }
  });
  
  return irys;
}

/**
 * Upload an image file to Arweave
 * 
 * @param {string} imagePath - Path to the image file
 * @returns {Promise<string>} - Arweave URI of the uploaded image
 */
async function uploadImage(imagePath) {
  try {
    console.log('\n📤 Uploading image to Arweave...');
    console.log('Image path:', imagePath);
    
    // Check if file exists
    if (!fs.existsSync(imagePath)) {
      throw new Error(`Image file not found: ${imagePath}`);
    }
    
    // Get file stats
    const stats = fs.statSync(imagePath);
    console.log(`Image size: ${(stats.size / 1024).toFixed(2)} KB`);
    
    // Initialize Irys
    const irys = await getIrysUploader();
    
    // Check balance
    const balance = await irys.getLoadedBalance();
    console.log(`Irys balance: ${irys.utils.fromAtomic(balance)} SOL`);
    
    // Get upload cost
    const fileSize = stats.size;
    const price = await irys.getPrice(fileSize);
    console.log(`Upload cost: ${irys.utils.fromAtomic(price)} SOL`);
    
    // Debug: Check balance and price types
    console.log(`Balance type: ${typeof balance}, Price type: ${typeof price}`);
    console.log(`Balance: ${balance.toString()}, Price: ${price.toString()}`);
    
    /**
     * Fund Irys if needed
     * You need to have SOL in your Irys account to pay for uploads
     * This transfers SOL from your wallet to your Irys account
     */
    if (balance.lt(price)) {
      console.log('\n💰 Funding Irys account...');
      // Calculate fund amount with proper integer handling
      const fundAmount = price.multipliedBy(1.1).integerValue(); // Ensure integer value
      console.log(`Fund amount: ${fundAmount.toString()}`);
      
      const fundTx = await irys.fund(fundAmount);
      console.log(`Funded ${irys.utils.fromAtomic(fundAmount)} SOL`);
      console.log('Fund transaction:', fundTx.id);
    }
    
    // Detect content type from file extension
    const ext = path.extname(imagePath).toLowerCase();
    const contentTypeMap = {
      '.png': 'image/png',
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.gif': 'image/gif',
      '.svg': 'image/svg+xml',
      '.webp': 'image/webp'
    };
    const contentType = contentTypeMap[ext] || 'application/octet-stream';
    
    /**
     * Upload to Arweave via Irys
     * 
     * Tags are metadata attached to the upload:
     * - Content-Type: Tells browsers how to display the file
     * - Application-ID: Helps categorize uploads (optional)
     * 
     * The transaction is immediately available at:
     * https://gateway.irys.xyz/{receipt.id}
     * And will be permanently stored on Arweave
     */
    console.log('\n⏳ Uploading...');
    const receipt = await irys.uploadFile(imagePath, {
      tags: [
        { name: 'Content-Type', value: contentType },
        { name: 'Application-ID', value: 'SolanaTokenMetadata' }
      ]
    });
    
    // Construct the URI
    const imageUri = `https://gateway.irys.xyz/${receipt.id}`;
    
    console.log('\n✅ Image uploaded successfully!');
    console.log('Arweave ID:', receipt.id);
    console.log('Image URI:', imageUri);
    console.log('Alternative gateways:');
    console.log(`- https://arweave.net/${receipt.id}`);
    console.log(`- https://gateway.irys.xyz/${receipt.id}`);
    
    return imageUri;
    
  } catch (error) {
    console.error('❌ Error uploading image:', error.message);
    throw error;
  }
}

/**
 * Upload metadata JSON to Arweave
 * 
 * @param {object} metadata - Token metadata object
 * @returns {Promise<string>} - Arweave URI of the uploaded metadata
 */
async function uploadMetadata(metadata) {
  try {
    console.log('\n📤 Uploading metadata JSON to Arweave...');
    console.log('Metadata:', JSON.stringify(metadata, null, 2));
    
    // Initialize Irys
    const irys = await getIrysUploader();
    
    // Convert metadata to JSON string
    const metadataString = JSON.stringify(metadata);
    const metadataSize = Buffer.byteLength(metadataString);
    
    console.log(`Metadata size: ${metadataSize} bytes`);
    
    // Check balance and fund if needed
    const balance = await irys.getLoadedBalance();
    const price = await irys.getPrice(metadataSize);
    
    console.log(`Upload cost: ${irys.utils.fromAtomic(price)} SOL`);
    
    if (balance.lt(price)) {
      console.log('\n💰 Funding Irys account...');
      const fundAmount = price.multipliedBy(1.1).integerValue();
      await irys.fund(fundAmount);
      console.log(`Funded ${irys.utils.fromAtomic(fundAmount)} SOL`);
    }
    
    /**
     * Upload JSON data
     * 
     * The upload method can handle strings, buffers, or readable streams
     * We're uploading JSON, so we set Content-Type to application/json
     */
    console.log('\n⏳ Uploading...');
    const receipt = await irys.upload(metadataString, {
      tags: [
        { name: 'Content-Type', value: 'application/json' },
        { name: 'Application-ID', value: 'SolanaTokenMetadata' }
      ]
    });
    
    // Construct the URI
    const metadataUri = `https://gateway.irys.xyz/${receipt.id}`;
    
    console.log('\n✅ Metadata uploaded successfully!');
    console.log('Arweave ID:', receipt.id);
    console.log('Metadata URI:', metadataUri);
    console.log('Alternative gateways:');
    console.log(`- https://arweave.net/${receipt.id}`);
    console.log(`- https://gateway.irys.xyz/${receipt.id}`);
    
    return metadataUri;
    
  } catch (error) {
    console.error('❌ Error uploading metadata:', error.message);
    throw error;
  }
}

/**
 * Upload token logo and create complete metadata
 * 
 * @param {object} tokenInfo - Basic token information (name, symbol, description)
 * @returns {Promise<string>} - Arweave URI of the uploaded metadata
 */
async function uploadTokenMetadata(tokenInfo) {
  try {
    console.log('\n🚀 Creating token metadata with logo...');
    
    // First, upload the logo image
    const logoPath = './eyes.jpg';
    if (!fs.existsSync(logoPath)) {
      throw new Error('eyes.jpg not found. Please make sure the image file exists in the project directory.');
    }
    
    console.log('📷 Uploading token logo...');
    const imageUri = await uploadImage(logoPath);
    
    // Create complete metadata object following Metaplex standard
    const metadata = {
      name: tokenInfo.name || "Black Eyes",
      symbol: tokenInfo.symbol || "Eyes", 
      description: tokenInfo.description || "Undercode Black Eyes Suspend",
      image: imageUri,
      external_url: tokenInfo.website || "",
      attributes: tokenInfo.attributes || [],
      properties: {
        files: [
          {
            uri: imageUri,
            type: "image/jpeg"
          }
        ],
        category: "image",
        creators: tokenInfo.creators || [
          {
            address: "", // Will be filled with wallet address
            share: 100
          }
        ]
      }
    };
    
    // Load wallet to get creator address
    try {
      const secretKey = JSON.parse(fs.readFileSync('wallet.json', 'utf-8'));
      const wallet = Keypair.fromSecretKey(Uint8Array.from(secretKey));
      metadata.properties.creators[0].address = wallet.publicKey.toString();
    } catch (error) {
      console.warn('Warning: Could not load wallet for creator address');
    }
    
    console.log('📄 Uploading metadata JSON...');
    const metadataUri = await uploadMetadata(metadata);
    
    // Save the complete metadata locally for reference
    const metadataFile = {
      ...metadata,
      metadataUri,
      createdAt: new Date().toISOString()
    };
    
    fs.writeFileSync('token-metadata.json', JSON.stringify(metadataFile, null, 2));
    console.log('\n💾 Metadata saved to token-metadata.json');
    console.log('🔗 Metadata URI:', metadataUri);
    
    return metadataUri;
    
  } catch (error) {
    console.error('❌ Error creating token metadata:', error.message);
    throw error;
  }
}

/**
 * Check Irys balance
 */
async function checkIrysBalance() {
  try {
    const irys = await getIrysUploader();
    const balance = await irys.getLoadedBalance();
    
    console.log('\n💰 Irys Account Balance');
    console.log('======================');
    console.log(`Balance: ${irys.utils.fromAtomic(balance)} SOL`);
    console.log(`Wallet: ${irys.address}`);
    
    return balance;
  } catch (error) {
    console.error('❌ Error checking balance:', error.message);
    throw error;
  }
}

/**
 * Fund Irys account
 * 
 * @param {number} amount - Amount in SOL to fund
 */
async function fundIrys(amount) {
  try {
    console.log(`\n💰 Funding Irys account with ${amount} SOL...`);
    
    const irys = await getIrysUploader();
    const atomicAmount = irys.utils.toAtomic(amount);
    
    // Ensure the amount is an integer
    const fundAmount = atomicAmount.integerValue();
    const receipt = await irys.fund(fundAmount);
    
    console.log('✅ Funding successful!');
    console.log('Transaction ID:', receipt.id);
    
    const newBalance = await irys.getLoadedBalance();
    console.log(`New balance: ${irys.utils.fromAtomic(newBalance)} SOL`);
    
    return receipt;
  } catch (error) {
    console.error('❌ Error funding Irys:', error.message);
    throw error;
  }
}

// Export functions
module.exports = {
  uploadImage,
  uploadMetadata,
  uploadTokenMetadata,
  checkIrysBalance,
  fundIrys,
  getIrysUploader
};

// Main execution when run directly
if (require.main === module) {
  // This runs only when the file is executed directly (not imported)
  
  async function main() {
    try {
      console.log('🚀 Starting token metadata upload...');
      
      // Default token info
      const tokenInfo = {
        name: "Black Eyes",
        symbol: "Eyes",
        description: "Undercode Black Eyes Suspend",
        website: "https://example.com",
        attributes: [
          { trait_type: "Type", value: "Utility Token" },
          { trait_type: "Network", value: "Solana" },
          { trait_type: "Standard", value: "SPL Token" }
        ]
      };
      
      console.log('\n📊 Token Info:');
      console.log(`Name: ${tokenInfo.name}`);
      console.log(`Symbol: ${tokenInfo.symbol}`);
      console.log(`Description: ${tokenInfo.description}`);
      
      // Upload token metadata (logo + metadata JSON)
      const metadataUri = await uploadTokenMetadata(tokenInfo);
      
      console.log('\n🎉 Upload completed successfully!');
      console.log('📄 Metadata URI:', metadataUri);
      console.log('\n📁 Files created:');
      console.log('- token-metadata.json (local backup)');
      console.log('\n🔗 Use this URI to add metadata to your token!');
      console.log('\n📋 Next steps:');
      console.log('1. Copy the metadata URI above');
      console.log('2. Update upload-metadata.js with this URI');
      console.log('3. Run "node upload-metadata.js" to attach metadata to your token');
      
    } catch (error) {
      console.error('❌ Upload failed:', error.message);
      
      // Common error solutions
      if (error.message.includes('wallet.json')) {
        console.log('\n💡 Solution: Run "node create-token.js" first to create a wallet');
      } else if (error.message.includes('eyes.jpg')) {
        console.log('\n💡 Solution: Make sure eyes.jpg exists in the project directory');
      } else if (error.message.includes('Insufficient balance')) {
        console.log('\n💡 Solution: Get devnet SOL from https://faucet.solana.com');
      } else if (error.message.includes('fund')) {
        console.log('\n💡 Solution: Your wallet needs SOL to pay for Arweave storage');
        console.log('   - Get devnet SOL from https://faucet.solana.com');
        console.log('   - Make sure your wallet has at least 0.1 SOL');
      }
      
      process.exit(1);
    }
  }
  
  main();
}
