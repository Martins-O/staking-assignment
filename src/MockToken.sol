// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";

contract MockToken is ERC20 {
    constructor() ERC20("StakeToken", "STK") {
        // Mint 1 million tokens to deployer for testing
        _mint(msg.sender, 1_000_000 * 10**18);
    }

    // Allow anyone to mint tokens for testing purposes
    function mint(address to, uint256 amount) public {
        _mint(to, amount);
    }

    // Faucet function - gives 1000 tokens to anyone
    function faucet() public {
        require(balanceOf(msg.sender) < 10000 * 10**18, "You already have enough tokens");
        _mint(msg.sender, 1000 * 10**18);
    }
}