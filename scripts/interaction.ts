import { network } from "hardhat";

async function main() {
  const { viem } = await network.connect({
    network: "localhost",
  });

  // Get wallet clients
  const [owner, notOwner] = await viem.getWalletClients();

  console.log("Owner:", owner.account.address);
  console.log("Not owner:", notOwner.account.address);

  // Attach deployed contract
  const contract = await viem.getContractAt(
    "SimpleStorage",
    "0x5fbdb2315678afecb367f032d93f642f64180aa3",
  );

  // OWNER sets value
  console.log("Setting value as owner...");

  const txHash = await contract.write.setValue([42n], {
    account: owner.account,
  });

  console.log("Transaction hash:", txHash);

  // Read value
  const val = await contract.read.getValue();

  console.log("Stored value:", val.toString());

  // NON-OWNER attempt
  console.log("Trying unauthorized write...");

  try {
    await contract.write.setValue([99n], {
      account: notOwner.account,
    });
  } catch (err) {
    console.error("Expected error:");
    console.error(err);
  }
}

main().catch(console.error);
