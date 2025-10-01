import {
  createWalletClient,
  custom,
  createPublicClient,
  parseEther,
  defineChain,
  formatEther,
  WalletClient,
  PublicClient,
  Chain,
} from "viem";
import "viem/window";
import { contractAddress, abi } from "./constants";
// DOM Element type assertions
const connectButton = document.getElementById("connectButton") as HTMLButtonElement;
const fundButton = document.getElementById("fundButton") as HTMLButtonElement;
const ethAmountInput = document.getElementById("ethAmount") as HTMLInputElement;
const balanceButton = document.getElementById("balanceButton") as HTMLButtonElement;
const withdrawButton = document.getElementById("withdrawButton") as HTMLButtonElement;
const ATAFButton = document.getElementById("ATAFButton") as HTMLButtonElement;

console.log("Hello from typescript!")

// Global variables with types
let walletClient: WalletClient;
let publicClient: PublicClient;

// // Extend Window interface to include ethereum
// declare global {
//   interface Window {
//     ethereum?: any;
//   }
// }

async function connect(): Promise<void> {
  if (typeof window.ethereum !== "undefined") {
    walletClient = createWalletClient({
      transport: custom(window.ethereum),
    });
    await walletClient.requestAddresses();
    connectButton.innerHTML = "Connected!";
  } else {
    connectButton.innerHTML = "Please install Metamask";
  }
}

async function fund(): Promise<void> {
  const ethAmount = ethAmountInput.value;
  console.log(`Funding with ${ethAmount}.... `);

  if (typeof window.ethereum !== "undefined" && walletClient) {
    const [connectedAccount] = await walletClient.requestAddresses();
    const currentChain = await getCurrentChain(walletClient);
    
    publicClient = createPublicClient({
      transport: custom(window.ethereum),
    });
    
    const { request } = await publicClient.simulateContract({
      address: contractAddress,
      abi,
      functionName: "fund",
      account: connectedAccount,
      chain: currentChain,
      value: parseEther(ethAmount),
    });
    
    const hash = await walletClient.writeContract(request);
    console.log(hash);
  } else {
    connectButton.innerHTML = "Please install Metamask";
  }
}

async function getCurrentChain(client: WalletClient): Promise<Chain> {
  const chainId = await client.getChainId();
  const currentChain = defineChain({
    id: chainId,
    name: "Custom Chain",
    nativeCurrency: {
      name: "Ether",
      symbol: "ETH",
      decimals: 18,
    },
    rpcUrls: {
      default: {
        http: ["http://localhost:8545"],
      },
    },
  });
  return currentChain;
}

async function getbalance(): Promise<void> {
  if (typeof window.ethereum !== "undefined") {
    publicClient = createPublicClient({
      transport: custom(window.ethereum),
    });
    
    const balance = await publicClient.getBalance({
      address: contractAddress,
    });
    
    console.log(formatEther(balance));
  } else {
    connectButton.innerHTML = "Please install Metamask";
  }
}

async function withdraw(): Promise<void> {
  console.log("Withdrawing funds...");

  if (typeof window.ethereum !== "undefined" && walletClient) {
    const [connectedAccount] = await walletClient.requestAddresses();
    const currentChain = await getCurrentChain(walletClient);
    
    publicClient = createPublicClient({
      transport: custom(window.ethereum),
    });
    
    const { request } = await publicClient.simulateContract({
      address: contractAddress,
      abi,
      functionName: "withdraw",
      account: connectedAccount,
      chain: currentChain,
    });
    
    const hash = await walletClient.writeContract(request);
    console.log(hash);
  } else {
    connectButton.innerHTML = "Please install Metamask";
  }
}

async function ataf(): Promise<void> {
    console.log("Getting address to amount funded...");

  if (typeof window.ethereum !== "undefined" && walletClient) {
    const [connectedAccount] = await walletClient.requestAddresses();
    
    publicClient = createPublicClient({
      transport: custom(window.ethereum),
    });
    
    const amountFunded = await publicClient.readContract({
    address: contractAddress,
    abi,
    functionName: "getAddressToAmountFunded",
    args: [connectedAccount],
    });
      
    console.log(`Amount funded: ${formatEther(amountFunded as bigint)} ETH`);
      
    } else {
    connectButton.innerHTML = "Please install Metamask";
  }
}

// Event listeners
connectButton.onclick = connect;
fundButton.onclick = fund;
balanceButton.onclick = getbalance;
withdrawButton.onclick = withdraw;
ATAFButton.onclick = ataf;