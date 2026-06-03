import { network } from "hardhat";

async function main() {
  // Create local OP-style network
  const { viem } = await network.create({
    network: "hardhatOp",
    chainType: "op",
  });

  console.log("Deploying LabToken...");
  // Get wallet
  const [deployer] = await viem.getWalletClients();

  console.log("Deploying from:", deployer.account.address);

  // Get contract artifact
  const LabToken = await viem.deployContract("LabToken");

  console.log("Contract deployed to:", LabToken.address);
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});

// const f = LabToken.filters.Transfer();
// const events = await LabToken.queryFilter(f);
// events.forEach((e) => {
//   console.log(
//     `From: ${e.args.from} | To: ${e.args.to} | Amount: ${e.args.value}`,
//   );
// });
