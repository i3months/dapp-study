import { useAccount, useSwitchChain } from "wagmi";
import { TARGET_CHAIN } from "./wagmi";

// 지갑이 Kairos가 아닌 다른 체인에 연결돼 있으면 트랜잭션 전에 체인을 전환한다
export function useEnsureChain() {
  const { chainId } = useAccount();
  const { switchChainAsync } = useSwitchChain();
  return async () => {
    if (chainId !== TARGET_CHAIN.id) {
      await switchChainAsync({ chainId: TARGET_CHAIN.id });
    }
  };
}
