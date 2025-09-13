// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "forge-std/Script.sol";
import "../src/MockToken.sol";
import "../src/StakingContract.sol";

contract DeployStaking is Script {
    function run() external {
        vm.startBroadcast();

        console.log("=== Deploying StakeVault Contracts ===");
        console.log("Deployer address:", msg.sender);

        // Deploy MockToken first for testing
        MockToken token = new MockToken();
        console.log("MockToken (STK) deployed at:", address(token));
        console.log(
            "Token total supply:",
            token.totalSupply() / 10 ** 18,
            "STK"
        );

        // Deploy StakingContract with testing-friendly parameters
        StakingContract stakingContract = new StakingContract(
            address(token), // stakingToken
            20, // initialApr (20% - high for demo)
            2 minutes, // minLockDuration (2 minutes for quick testing)
            1, // aprReductionPerThousand (1% reduction per 1000 tokens)
            10 // emergencyWithdrawPenalty (10%)
        );

        console.log("StakingContract deployed at:", address(stakingContract));

        uint256 rewardAmount = 500_000 * 10 ** 18; // 500k tokens for rewards
        token.transfer(address(stakingContract), rewardAmount);
        console.log(
            "Transferred",
            rewardAmount / 10 ** 18,
            "STK to staking contract for rewards"
        );

        console.log(
            "Deployer STK balance:",
            token.balanceOf(msg.sender) / 10 ** 18,
            "STK"
        );

        console.log("");
        console.log("=== Deployment Complete ===");
        console.log("Token:", address(token));
        console.log("Staking:", address(stakingContract));
        console.log("Initial APR: 20%");
        console.log("Lock Duration: 2 minutes (testing)");
        console.log("Emergency Penalty: 10%");
        console.log("");
        console.log("Next steps:");
        console.log("1. Update .env.local with:");
        console.log(
            "   NEXT_PUBLIC_CONTRACT_ADDRESS=",
            address(stakingContract)
        );
        console.log("   NEXT_PUBLIC_TOKEN_ADDRESS=", address(token));
        console.log("2. Get test tokens: call faucet() on MockToken");
        console.log("3. Start the frontend and test!");

        vm.stopBroadcast();
    }
}
