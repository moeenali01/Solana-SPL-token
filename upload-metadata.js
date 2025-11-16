const {
  Connection,
  Keypair,
  PublicKey,
  clusterApiUrl,
  Transaction,
  sendAndConfirmTransaction
} = require('@solana/web3.js');
const {
  createCreateMetadataAccountV3Instruction,
  PROGRAM_ID: METADATA_PROGRAM_ID
} = require('@metaplex-foundation/mpl-token-metadata');
const fs = require('fs');

async function addMetadata() {
  // Connect to devnet
  const connection = new Connection(clusterApiUrl('devnet'), 'confirmed');
  
  // Load wallet
  const secretKey = JSON.parse(fs.readFileSync('wallet.json', 'utf-8'));
  const payer = Keypair.fromSecretKey(Uint8Array.from(secretKey));
  
  // Debug: Check if METADATA_PROGRAM_ID is defined
  console.log('Metadata Program ID:', METADATA_PROGRAM_ID?.toString());
  if (!METADATA_PROGRAM_ID) {
    throw new Error('METADATA_PROGRAM_ID is undefined. Please check your @metaplex-foundation/mpl-token-metadata installation.');
  }
  
  // Load token info
  const tokenInfo = JSON.parse(fs.readFileSync('token-info.json', 'utf-8'));
  const mintAddress = new PublicKey(tokenInfo.mintAddress);
  
  console.log('Adding metadata to token:', mintAddress.toString());
  
  // Load metadata URI from the uploaded metadata
  let metadataUri;
  try {
    const uploadedMetadata = JSON.parse(fs.readFileSync('token-metadata.json', 'utf-8'));
    metadataUri = uploadedMetadata.metadataUri;
    console.log('Using metadata URI from token-metadata.json:', metadataUri);
  } catch (error) {
    // Fallback to the hardcoded URI from successful upload
    metadataUri = 'https://gateway.irys.xyz/7izdKQweEfY2e3WezjRQKdVmGKJQDoqZg1RXaR1671FM';
    console.log('Using fallback metadata URI:', metadataUri);
  }
  
  // Token metadata
  const metadata = {
    name: 'Black Eyes',
    symbol: 'Eyes',
    uri: metadataUri,
    sellerFeeBasisPoints: 0,
    creators: null,
    collection: null,
    uses: null
  };
  
  // Derive metadata account address
  const [metadataAddress] = PublicKey.findProgramAddressSync(
    [
      Buffer.from('metadata'),
      METADATA_PROGRAM_ID.toBuffer(),
      mintAddress.toBuffer()
    ],
    METADATA_PROGRAM_ID
  );
  
  console.log('Metadata Account:', metadataAddress.toString());
  
  // Create metadata instruction
  const createMetadataIx = createCreateMetadataAccountV3Instruction(
    {
      metadata: metadataAddress,
      mint: mintAddress,
      mintAuthority: payer.publicKey,
      payer: payer.publicKey,
      updateAuthority: payer.publicKey
    },
    {
      createMetadataAccountArgsV3: {
        data: {
          name: metadata.name,
          symbol: metadata.symbol,
          uri: metadata.uri,
          sellerFeeBasisPoints: metadata.sellerFeeBasisPoints,
          creators: metadata.creators,
          collection: metadata.collection,
          uses: metadata.uses
        },
        isMutable: true,
        collectionDetails: null
      }
    }
  );
  
  // Create and send transaction
  const transaction = new Transaction().add(createMetadataIx);
  
  console.log('\nSending transaction...');
  const signature = await sendAndConfirmTransaction(
    connection,
    transaction,
    [payer]
  );
  
  console.log('\n✅ Metadata Added Successfully!');
  console.log('Transaction Signature:', signature);
  console.log('Metadata Account:', metadataAddress.toString());
  console.log('\nView on Solana Explorer:');
  console.log(`https://explorer.solana.com/tx/${signature}?cluster=devnet`);
  
  // Update token info file
  tokenInfo.metadataAddress = metadataAddress.toString();
  tokenInfo.metadata = metadata;
  fs.writeFileSync('token-info.json', JSON.stringify(tokenInfo, null, 2));
}

addMetadata().catch(console.error);
