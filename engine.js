import { MAGIC_SQUARE } from './magic-square.js';

const MAX_MARKS_PER_PLAYER = 3;
const MARKS_LIMIT = MAX_MARKS_PER_PLAYER * 2;
const Keys = Object.freeze({ EMPTY: ' ', X: 'X', O: 'O' });
const DEFAULT_OPTIONS = Object.freeze({
  maxMovesPerPlayer: 10,
  startingPlayer: Keys.X,
});

/**
 * Class representing a single game of Moon Chess. It enforces the rules and tracks game state. See
 * [README.md](../README.md) for an explanation of the rules.
 *
 * Board layout (with square indices):
 *
 * ```txt
 * ┌───┬───┬───┐
 * │ 0 │ 1 │ 2 │
 * ├───┼───┼───┤
 * │ 3 │ 4 │ 5 │
 * ├───┼───┼───┤
 * │ 6 │ 7 │ 8 │
 * └───┴───┴───┘
 * ```
 *
 * The players are represented by the strings `'X'` and `'O'`. An empty square is represented by the
 * string `' '` (empty string).
 */
class MoonChess {
  static Keys = Keys;

  #options;
  #squares;
  #turn;
  #toPlay;
  #lastPlays;
  #winner;

  /**
   * Options:
   *
   * - `maxMovesPerPlayer: number?` (default = `10`): The maximum number of moves each player can
   *   make before the game ends in a draw; must be an integer greater than `2`
   * - `startingPlayer: string?` (default = `X`): The player who makes the first move; either `'X'`
   *   or `'O'`
   *
   * @param {Object} [options] game options
   * @throws {TypeError} if `maxMovesPerPlayer` is not an integer
   * @throws {RangeError} if `maxMovesPerPlayer` is less than `3`
   * @throws {Error} if `startingPlayer` is not `'X'` or `'O'`
   */
  constructor(options) {
    this.#options = { ...DEFAULT_OPTIONS, ...options };

    if (!Number.isInteger(this.#options.maxMovesPerPlayer)) {
      throw new TypeError('maxMovesPerPlayer must be an integer');
    }

    if (this.#options.maxMovesPerPlayer < 3) {
      throw new RangeError('maxMovesPerPlayer must be at least 3');
    }

    if (this.#options.startingPlayer !== Keys.X && this.#options.startingPlayer !== Keys.O) {
      throw new Error('startingPlayer must be either \'X\' or \'O\'');
    }

    this.#options.maxMoves = this.#options.maxMovesPerPlayer * 2;
    this.#squares = new Array(9).fill(Keys.EMPTY);
    this.#turn = 0;
    this.#toPlay = this.#options.startingPlayer;
    this.#lastPlays = [];
    this.#winner = null;
  }

  /**
   * @return {number} the current turn number (starting from `0`)
   */
  get turn() {
    return this.#turn;
  }

  /**
   * @return {number|null} the index of the square where the oldest mark will be removed at the
   * start of the next turn, or `null` if no mark will be removed
   */
  get toBeRemoved() {
    return this.#lastPlays.length === 5 ? this.#lastPlays[0] : null;
  }

  /**
   * @return {string|null} the player whose turn it is; `null` if the game is over
   */
  get toPlay() {
    return this.#toPlay;
  }

  /**
   * Returns the indices of all marks currently on the board, in the order that they were played.
   * The last element is the index of the most recently played mark.
   *
   * @return {number[]} the indices of all marks on the board
   */
  get playOrder() {
    return [ ...this.#lastPlays ];
  }

  /**
   * @return {number[]} the indices of the squares where the current player can play their mark
   */
  get validMoves() {
    if (this.#toPlay === null) {
      return [];
    }

    return this.#squares
      .map((square, index) => (square === Keys.EMPTY ? index : null))
      .filter(index => index !== null);
  }

  /**
   * @return {string|null} the winning player (`'X'` or `'O'`), `' '` if a draw, or `null` if the
   * game is ongoing
   */
  get winner() {
    return this.#winner;
  }

  /**
   * Retrieves the mark at the square with the given index.
   *
   * @param {number} index the square index
   * @returns {string} the mark at the square; one of `'X'`, `'O'`, or `' '`
   */
  at(index) {
    validateIndex(index);
    return this.#squares[index];
  }

  /**
   * Returns an array containing the indices of the squares occupied by the given player's marks,
   * not including any that is about to be removed.
   *
   * @param {string} player the player whose marks are to be retrieved (`'X'` or `'O'`)
   * @param {boolean} includeToBeRemoved whether to include the mark that is about to be removed
   * @returns {number[]} the indices of that player's marks
   */
  getPlayerMarks(player, includeToBeRemoved = false) {
    const toBeRemoved = this.toBeRemoved;
    return this.#squares
      .map((mark, index) => (mark === player ? index : null))
      .filter(mark => mark !== null && (includeToBeRemoved || mark !== toBeRemoved));
  }

  /**
   * Plays a move for the current player at the given square index.
   *
   * @param {number} index the index of the square where the current player's mark is to be placed
   * @throws {Error} if the game is over
   * @throws {RangeError} if the index is not an integer between 0 and 8, inclusive
   * @throws {Error} if the square is already occupied
   * @returns {number|null} the index of the square where the oldest mark was removed, or `null` if
   * no mark was removed
   * @see [MAGIC_SQUARE.md](MAGIC_SQUARE.md) for an explanation of how the win condition is detected
   */
  play(index) {
    if (this.#winner !== null) {
      throw new Error('The game is over');
    }

    if (this.at(index) !== Keys.EMPTY) {
      throw new Error(`Square ${index} is already occupied`);
    }

    this.#turn++;
    this.#squares[index] = this.#toPlay;
    this.#lastPlays.push(index);
    let removed = null;

    if (this.#lastPlays.length === MARKS_LIMIT) {
      removed = this.#lastPlays.shift();
      this.#squares[removed] = Keys.EMPTY;
    }

    const indices = this.getPlayerMarks(this.#toPlay, true);

    if (MAGIC_SQUARE.isWin(indices)) {
      // A player has won
      this.#winner = this.#toPlay;
      this.#toPlay = null;
    } else if (this.#turn === this.#options.maxMoves) {
      // The game is a draw
      this.#winner = Keys.EMPTY;
      this.#toPlay = null;
    } else {
      // The game continues
      this.#toPlay = opponent(this.#toPlay);
    }

    return removed;
  }

  /**
   * @returns {string} a string representation of the current board state
   */
  toString() {
    return `┌───┬───┬───┐
│ ${this.#squares[0]} │ ${this.#squares[1]} │ ${this.#squares[2]} │
├───┼───┼───┤
│ ${this.#squares[3]} │ ${this.#squares[4]} │ ${this.#squares[5]} │
├───┼───┼───┤
│ ${this.#squares[6]} │ ${this.#squares[7]} │ ${this.#squares[8]} │
└───┴───┴───┘`;
  }
}

/**
 * Validates the given value as a square index.
 *
 * @param {number} index - the value to validate
 * @throws {RangeError} if the index is not an integer between 0 and 8, inclusive
 */
const validateIndex = index => {
  if (!Number.isInteger(index) || index < 0 || index > 8) {
    throw new RangeError('Parameter index must be an integer between 0 and 8, inclusive');
  }
}

/**
 * Returns the given player's opponent.
 *
 * @param {string} player the player whose opponent is to be retrieved (`'X'` or `'O'`)
 * @returns {string} the given player's opponent
 */
const opponent = player => (player === Keys.X ? Keys.O : Keys.X);

export { MoonChess };
