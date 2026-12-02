import { getPublicClient } from "@wagmi/core";
import type { Address } from "viem";
import { config, TARGET_CHAIN } from "~/lib/wagmi";
import { SURVEY_ABI, SURVEY_FACTORY, SURVEY_FACTORY_ABI } from "../constant";

export interface OnchainSurvey {
  address: Address;
  title: string;
  description: string;
  targetNumber: number;
  rewardAmount: bigint;
  count: number;
  respondents: Address[];
}

const client = () => getPublicClient(config, { chainId: TARGET_CHAIN.id });

// SurveyFactory에 등록된 모든 Survey 컨트랙트의 기본 정보를 읽어온다
export async function fetchSurveys(): Promise<OnchainSurvey[]> {
  const publicClient = client();
  const addresses = await publicClient.readContract({
    address: SURVEY_FACTORY,
    abi: SURVEY_FACTORY_ABI,
    functionName: "getSurveys",
  });
  return Promise.all(addresses.map((address) => fetchSurvey(address)));
}

export async function fetchSurvey(address: Address): Promise<OnchainSurvey> {
  const publicClient = client();
  const read = <F extends "title" | "description" | "targetNumber" | "rewardAmount" | "getAnswers">(
    functionName: F,
  ) => publicClient.readContract({ address, abi: SURVEY_ABI, functionName });

  const [title, description, targetNumber, rewardAmount, answers] =
    await Promise.all([
      read("title"),
      read("description"),
      read("targetNumber"),
      read("rewardAmount"),
      read("getAnswers"),
    ]);
  return {
    address,
    title,
    description,
    targetNumber: Number(targetNumber),
    rewardAmount,
    count: answers.length,
    respondents: answers.map((a) => a.respondent),
  };
}
