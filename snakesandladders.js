const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const BOARD_SIZE = 100;
const NUM_PLAYERS = 2; // Can be 2-4

// Snakes: head -> tail (going down)
const snakes = {
  16: 6,
  47: 26,
  49: 11,
  56: 53,
  62: 18,
  87: 24,
  93: 73,
  95: 75,
  98: 79
};

// Ladders: bottom -> top (going up)
const ladders = {
  2: 38,
  7: 14,
  15: 26,
  21: 42,
  28: 84,
  36: 44,
  51: 67,
  72: 91,
  80: 99
};

let gameState = {
  players: [],
  currentPlayerIndex: 0,
  gameOver: false
};

function initGame(numPlayers) {
  const colors = ['Red', 'Blue', 'Green', 'Yellow'];
  for (let i = 0; i < numPlayers; i++) {
    gameState.players.push({
      name: colors[i],
      position: 0,
      id: i
    });
  }
}

function printBoard() {
  console.log('\n========== SNAKES AND LADDERS ==========\n');
  gameState.players.forEach(player => {
    console.log(`${player.name}: Position ${player.position}`);
  });
  console.log('\n========================================\n');
}

function printBoardVisual() {
  console.log('\nBoard Status:');
  gameState.players.forEach(player => {
    const percentage = (player.position / BOARD_SIZE) * 100;
    const bars = Math.floor(percentage / 5);
    const emptyBars = 20 - bars;
    console.log(`${player.name.padEnd(6)} [${('█').repeat(bars)}${('░').repeat(emptyBars)}] ${player.position}/100`);
  });
  console.log('');
}

function rollDice() {
  return Math.floor(Math.random() * 6) + 1;
}

function checkSnakeOrLadder(position) {
  if (snakes[position]) {
    console.log(`  ⬇️  Snake! Moved from ${position} to ${snakes[position]}`);
    return snakes[position];
  }
  if (ladders[position]) {
    console.log(`  ⬆️  Ladder! Moved from ${position} to ${ladders[position]}`);
    return ladders[position];
  }
  return position;
}

function movePlayer(player, diceValue) {
  let newPosition = player.position + diceValue;
  
  if (newPosition > BOARD_SIZE) {
    newPosition = player.position;
    console.log(`  Dice value too high. Stay at ${player.position}`);
    return;
  }

  if (newPosition === BOARD_SIZE) {
    console.log(`  🎉 Reached position 100!`);
    player.position = newPosition;
    return;
  }

  player.position = newPosition;
  const finalPosition = checkSnakeOrLadder(newPosition);
  player.position = finalPosition;
}

function getCurrentPlayer() {
  return gameState.players[gameState.currentPlayerIndex];
}

function nextPlayer() {
  gameState.currentPlayerIndex = (gameState.currentPlayerIndex + 1) % gameState.players.length;
}

function checkWin() {
  for (let player of gameState.players) {
    if (player.position === BOARD_SIZE) {
      return player;
    }
  }
  return null;
}

function playTurn() {
  if (gameState.gameOver) {
    return;
  }

  printBoard();
  printBoardVisual();

  const winner = checkWin();
  if (winner) {
    console.log(`\n🏆 ${winner.name} wins the game! 🏆\n`);
    gameState.gameOver = true;
    rl.close();
    return;
  }

  const currentPlayer = getCurrentPlayer();
  console.log(`\n${currentPlayer.name}'s turn (Current position: ${currentPlayer.position})`);

  rl.question('Press Enter to roll the dice: ', () => {
    const dice = rollDice();
    console.log(`\n${currentPlayer.name} rolled: ${dice}`);

    movePlayer(currentPlayer, dice);

    console.log(`${currentPlayer.name} is now at position ${currentPlayer.position}`);

    if (currentPlayer.position === BOARD_SIZE) {
      console.log(`\n🎉 ${currentPlayer.name} wins the game! 🎉\n`);
      gameState.gameOver = true;
      rl.close();
      return;
    }

    nextPlayer();
    
    // Add a slight pause before next turn
    setTimeout(() => {
      playTurn();
    }, 500);
  });
}

console.log('Welcome to Snakes and Ladders!');
console.log('');
console.log('Game Rules:');
console.log('- Roll the dice to move your piece on the board');
console.log('- If you land on the bottom of a ladder, you climb up');
console.log('- If you land on the head of a snake, you slide down');
console.log('- First player to reach position 100 wins');
console.log('- If your move takes you beyond 100, you stay where you are');
console.log('');

initGame(NUM_PLAYERS);
playTurn();
