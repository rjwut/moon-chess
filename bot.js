import { MoonChess } from './engine.js';

const MAGIC_SQUARE = Object.freeze([ 8, 1, 6, 3, 5, 7, 4, 9, 2 ]);
const CENTER_VALUE = 5;
const CORNER_VALUES = [ 8, 6, 4, 2 ];

class Bot {
  #engine;
  #strength;
  #moveListener;

  /**
   * Sets up the `Bot` instance. This is the logic that handles Columbina's play.
   *
   * Each time `move()` is called, the bot will select a random number between `0` and `1`. If the
   * random number is less than the configured `strength`, the bot will pick an optimal move.
   * Otherwise, it will select a random valid move.
   *
   * @param {MoonChess} engine the game engine instance
   * @param {number} strength the strength of the bot's play, as a value between `0` (always random)
   * and `1` (always optimal)
   * @param {*} moveListener
   */
  constructor(engine, strength, moveListener) {
    this.#engine = engine;
    this.#strength = strength;
    this.#moveListener = moveListener;
  }

  /**
   * Determines what square the bot wants to play, and notifies the move listener.
   */
  move() {
    const strongest = this.#determineStrongestMove();
    let move = null;

    if (Math.random() < this.#strength) {
      move = strongest;
    } else {
      move = chooseRandom(
        this.#engine.validMoves.filter(index => index !== strongest)
      );
    }

    this.#moveListener(move);
  }

  /**
   * Determines the strongest move available according to the following strategy:
   *
   * 1. Divide up the squares into those held by the bot, those held by the opponent, and those that
   *    are valid moves (because they are currently empty).
   * 2. Convert all square indices to their magic square values.
   * 3. If the bot is occupying exactly two squares, add their values together and subtract the
   *    answer from 15. If the result is one of the empty square values, take it for the win.
   * 5. Remove the value of the opponent's earliest existing mark from the list of opponent-held
   *    squares. (It's still occupied, so it's not a valid move, but it will be removed after the
   *    bot's move.)
   * 4. If the opponent is occupying exactly two squares, add their values together and subtract the
   *    answer from 15. If the result is one of the empty square values, take it to block the
   *    opponent's win.
   * 6. For each valid move, iterate the values for squares occupied by the bot. Add the valid
   *    move's value and the bot-occupied square's value together. If the result is a value that
   *    corresponds to a square not occupied by an opponent's mark, add that valid move to the list
   *    of considered moves.
   * 7. If the list of considered moves is empty, consider all valid moves instead.
   * 8. If the center square is one of the considered moves, and the opponent has at least one mark
   *    on the board, take it.
   * 9. If any corner squares are among the considered moves, take one at random.
   * 10. Otherwise, take any of the considered moves at random.
   *
   * @returns {number} the index of the strongest move
   */
  #determineStrongestMove() {
    let columbina = toMagicSquareValues(
      this.#engine.getPlayerMarks(MoonChess.Keys.X)
    );
    const validMoves = toMagicSquareValues(this.#engine.validMoves);

    // Take winning move if available
    const win = findWin(columbina, validMoves);

    if (win !== null) {
      console.log('Taking winning move at ' + win);
      return win;
    }

    // Block the opponent's winning move if available
    const traveler = toMagicSquareValues(
      this.#engine.getPlayerMarks(MoonChess.Keys.O)
        .filter(index => index !== this.#engine.toBeRemoved)
    );

    const block = findWin(traveler, validMoves);

    if (block !== null) {
      console.log('Blocking opponent\'s winning move at ' + block);
      return block;
    }

    let considered = validMoves.filter(
      validValue => columbina.find(
        myValue => !traveler.includes(15 - validValue - myValue)
      )
    );

    if (!considered.length) {
      considered = validMoves;
    }

    let moveValue;

    if (considered.includes(CENTER_VALUE) && traveler.length !== 0) {
      moveValue = CENTER_VALUE;
    } else {
      const cornerValues = considered.filter(value => CORNER_VALUES.includes(value));
      moveValue = chooseRandom(cornerValues.length ? cornerValues : considered);
    }

    const moveIndex = MAGIC_SQUARE.indexOf(moveValue);
    console.log('Taking square at ' + moveIndex);
    return moveIndex;
  }

  /**
   * Given the indexes of a player's marks, determines if there is a winning move available to that
   * player.
   *
   * @param {number[]} attacker the indices of the attacking player's marks
   * @param {number[]} validMoves the indices of the empty squares
   * @returns {number|null} the index of the winning move, or `null` if none found
   */
  #findWinningMove(attacker, validMoves) {
    console.log('Attacker\'s marks', attacker);

    if (attacker.length !== 2) {
      return null;
    }

    const winningMove = this.#engine.getLine(...attacker);

    if (winningMove !== null) {
      console.log('Winning move would be at ' + winningMove);
      console.log('Valid moves', validMoves);
    }

    return validMoves.includes(winningMove) ? winningMove : null;
  }
}

const toMagicSquareValues = indices => indices.map(index => MAGIC_SQUARE[index]);

const findWin = (attackerValues, validValues) => {
  if (attackerValues.length !== 2) {
    return null;
  }

  const win = 15 - attackerValues[0] - attackerValues[1];
  return validValues.includes(win) ? MAGIC_SQUARE.indexOf(win) : null;
};

/**
 * Chooses a random index from the given list of indices.
 *
 * @param {number} indices indices to choose from
 * @returns {number} the chosen index
 */
const chooseRandom = indices => indices[Math.floor(Math.random() * indices.length)];

export { Bot };
