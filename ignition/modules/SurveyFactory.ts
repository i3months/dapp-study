import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";
import { parseEther } from "ethers";

// min_pool_amount: 0.1 KAIA, min_reward_amount: 0.001 KAIA
export default buildModule("SurveyFactoryModule", (m) => {
  const minPoolAmount = m.getParameter("minPoolAmount", parseEther("0.1"));
  const minRewardAmount = m.getParameter("minRewardAmount", parseEther("0.001"));

  const surveyFactory = m.contract("SurveyFactory", [
    minPoolAmount,
    minRewardAmount,
  ]);

  return { surveyFactory };
});
