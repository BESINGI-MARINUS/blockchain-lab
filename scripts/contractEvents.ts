import { network } from "hardhat";

const { viem } = await network.create({
  network: "hardhatOp",
  chainType: "op",
});

async function main() {
  // 1. Get the public client
  const publicClient = await viem.getPublicClient();
  const [owner, receiver] = await viem.getWalletClients();

  // Replace this with your actual deployed contract address!
  const contractAddress = "0x5fbdb2315678afecb367f032d93f642f64180aa3";
  const labToken = await viem.getContractAt("LabToken", contractAddress);

  // 2. Fetch all past 'Transfer' events from the block the contract was deployed (or block 0)
  let pastEvents = await publicClient.getContractEvents({
    address: labToken.address,
    abi: labToken.abi,
    eventName: "Transfer",
    fromBlock: 0n,
  });
  if (pastEvents.length === 0) console.log("No transfers found yet.");

  // EXECUTE NEW TRANSFER TO GENERATE NEW EVENT
  const transferAmount = 50n * 10n ** 18n;
  console.log(
    `\n[2] Transferring ${transferAmount.toString()} tokens to ${receiver.account.address}...`,
  );

  // Execute the transfer from the owner account
  const txHash = await labToken.write.mint(
    [receiver.account.address, transferAmount],
    {
      account: owner.account,
    },
  );
  await publicClient.waitForTransactionReceipt({ hash: txHash });
  console.log("Transfer transaction confirmed!");

  //  RE-QUERY EVENTS
  console.log("\n[3] Updated Event Logs (Observe the new entry):");
  pastEvents = await publicClient.getContractEvents({
    address: labToken.address,
    abi: labToken.abi,
    eventName: "Transfer",
    fromBlock: 0n,
  });

  console.log("All Events: ", pastEvents);
  //  Print out the logs
  pastEvents.forEach((e: any, index) => {
    console.log(
      `Log #${index + 1} -> From: ${e.args.from} | To: ${e.args.to} | Amount: ${e.args.value}`,
    );
  });
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
