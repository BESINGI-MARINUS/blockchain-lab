import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { network } from "hardhat";

const { viem } = await network.create({
  network: "hardhatOp",
  chainType: "op",
});

// A helper fixture to keep tests clean and isolated
async function deploySecureStorageFixture() {
  const [owner, nonOwner] = await viem.getWalletClients();
  const publicClient = await viem.getPublicClient();
  const secureStorage = await viem.deployContract("SecureStorage");

  return { secureStorage, owner, nonOwner, publicClient };
}

describe("SecureStorage Pause Functionality", () => {
  describe("When Unpaused", () => {
    it("should allow the owner to set values", async () => {
      const { secureStorage, publicClient } =
        await deploySecureStorageFixture();

      // Check initial state (assert.equal handles BigInt natively)
      assert.equal(await secureStorage.read.getValue(), 0n);

      // Set value to 100
      const txHash = await secureStorage.write.setValue([100n]);
      await publicClient.waitForTransactionReceipt({ hash: txHash });

      assert.equal(await secureStorage.read.getValue(), 100n);
    });
  });

  describe("When Paused", () => {
    it("should block state modifications", async () => {
      const { secureStorage, publicClient } =
        await deploySecureStorageFixture();

      // 1. Pause the contract
      const pauseTx = await secureStorage.write.pause();
      await publicClient.waitForTransactionReceipt({ hash: pauseTx });

      // 2. Assert that the promise rejects with the OpenZeppelin custom error
      await assert.rejects(
        secureStorage.write.setValue([50n]),
        /EnforcedPause/,
      );
    });

    it("should allow state modifications again after unpausing", async () => {
      const { secureStorage, publicClient } =
        await deploySecureStorageFixture();

      // Pause and unpause
      const pauseTx = await secureStorage.write.pause();
      await publicClient.waitForTransactionReceipt({ hash: pauseTx });

      const unpauseTx = await secureStorage.write.unpause();
      await publicClient.waitForTransactionReceipt({ hash: unpauseTx });

      // Action should succeed
      const txHash = await secureStorage.write.setValue([200n]);
      await publicClient.waitForTransactionReceipt({ hash: txHash });

      assert.equal(await secureStorage.read.getValue(), 200n);
    });
  });

  describe("Access Control (Security)", () => {
    it("should prevent a non-owner from pausing the contract", async () => {
      const { secureStorage, nonOwner } = await deploySecureStorageFixture();

      // Attempt to pause using the unauthorized account
      await assert.rejects(
        secureStorage.write.pause([], { account: nonOwner.account }),
        /OwnableUnauthorizedAccount/,
      );
    });
  });
});
