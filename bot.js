import { MoonChess } from './engine.js';
import { MAGIC_SQUARE } from './magic-square.js';

const CENTER = 4;
const CORNERS = [ 0, 2, 6, 8 ];

/**
 * Class that handles Columbina's play.
 */
class Bot {
  #engine;
  #strength;
  #moveListener;

  /**
   * Sets up the `Bot` instance. This is the logic that handles Columbina's play.
   *
   * @param {MoonChess} engine the game engine instance
   * @param {number} strength the strength of the bot's play, as a value between `0` (always random,
   * never optimal) and `1` (always optimal)
   * @param {Function} moveListener a function that will be invoked when the bot wants to make a
   * move, passing in the index of the square to play
   */
  constructor(engine, strength, moveListener) {
    this.#engine = engine;
    this.#strength = strength;
    this.#moveListener = moveListener;
  }

  /**
   * Determines what square the bot wants to play, and notifies the move listener.
   *
   * Each time `move()` is called, the bot will select a random number between `0` and `1`. If the
   * random number is less than the configured `strength`, the bot will pick an optimal move.
   * Otherwise, it will randomly select a different valid move.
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
    let columbina = this.#engine.getPlayerMarks(MoonChess.Keys.X);
    const validMoves = this.#engine.validMoves;

    // Take winning move if available
    const win = MAGIC_SQUARE.findWin(columbina, validMoves);

    if (win !== null) {
      return win;
    }

    // Block the opponent's winning move if available
    const traveler = this.#engine.getPlayerMarks(MoonChess.Keys.O);
    const block = MAGIC_SQUARE.findWin(traveler, validMoves);

    if (block !== null) {
      return block;
    }

    // Find all moves that create win opportunities
    let considered = [];
    const playOrder = this.#engine.playOrder;

    if (playOrder.length === 5) {
      const existingIndex = playOrder[3];
      considered = validMoves.filter(
        move => MAGIC_SQUARE.moveCreatesWinOpportunity(move, existingIndex, traveler)
      );
    }

    if (!considered.length) {
      // No move can create a win opportunity, so consider all valid moves
      considered = validMoves;
    }

    let move;

    if (considered.includes(CENTER) && traveler.length !== 0) {
      move = CENTER;
    } else {
      const corners = considered.filter(value => CORNERS.includes(value));
      move = chooseRandom(corners.length ? corners : considered);
    }

    return move;
  }
}

/**
 * Chooses a random value from the given array.
 *
 * @param {number[]} values the values to choose from
 * @returns {number} the chosen value
 */
const chooseRandom = values => values[Math.floor(Math.random() * values.length)];

export { Bot };
