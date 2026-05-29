import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

export default buildModule("SecureStorage", (m) => {
  const secureStorage = m.contract("SecureStorage");

  m.call(secureStorage, "setValue", [5n]);

  return { secureStorage };
});
