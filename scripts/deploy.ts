import { network } from "hardhat";

async function main() {
  // Create local OP-style network
  const { viem } = await network.create({
    network: "hardhatOp",
    chainType: "op",
  });

  console.log("Deploying SimpleStorage...");

  // Get wallet
  const [deployer] = await viem.getWalletClients();

  console.log("Deploying from:", deployer.account.address);

  // Get contract artifact
  const simpleStorage = await viem.deployContract("SimpleStorage");

  console.log("Contract deployed to:", simpleStorage.address);

  // Write to contract
  const hash = await simpleStorage.write.setValue([42n]);

  console.log("Transaction hash:", hash);

  // Read from contract,
  const value = await simpleStorage.read.getValue();

  console.log("Stored value:", value.toString());
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
