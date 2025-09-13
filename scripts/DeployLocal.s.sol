// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "forge-std/Script.sol";
import "../src/MockToken.sol";
import "../src/StakingContract.sol";

contract DeployLocal is Script {
    function run() external {
        vm.startBroadcast();

        // Deploy MockToken
        MockToken token = new MockToken();
        
        // Deploy StakingContract with quick testing parameters
        StakingContract stakingContract = new StakingContract(
            address(token),    // stakingToken
            50,               // initialApr (50% - very high for testing)
            30 seconds,       // minLockDuration (30 seconds for instant testing)
            2,                // aprReductionPerThousand (2% reduction per 1000 tokens)
            15                // emergencyWithdrawPenalty (15%)
        );
        
        // Transfer tokens to staking contract for rewards
        uint256 rewardAmount = 900_000 * 10**18; // 900k tokens for rewards
        token.transfer(address(stakingContract), rewardAmount);

        console.log("Token:", address(token));
        console.log("Staking:", address(stakingContract));

        vm.stopBroadcast();
    }
}