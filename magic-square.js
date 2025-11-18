const VALUES = Object.freeze([ 2, 7, 6, 9, 5, 1, 4, 3, 8 ]);
const WIN = 15;

/**
 * Handles magic square calculations, used to detect win conditions.
 *
 * A [_magic square_](https://en.wikipedia.org/wiki/Magic_square) is a square grid of numbers
 * arranged such that the sums of the numbers in each row, column, and both main diagonals are the
 * same. Below is one possible 3x3 magic square, where each row, column, and diagonal sums to 15:
 *
 * ```txt
 * ┌───┬───┬───┐
 * │ 2 │ 7 │ 6 │
 * ├───┼───┼───┤
 * │ 9 │ 5 │ 1 │
 * ├───┼───┼───┤
 * │ 4 │ 3 │ 8 │
 * └───┴───┴───┘
 * ```
 *
 * Not only do the possible lines sum to 15, but there are no other combinations of three values in
 * the square that sum to 15. This property can be used to quickly detect a win in Moon Chess; a
 * position is a win if the player has three stones on the board whose corresponding magic square
 * values sum to 15. This is much easier to test than checking all possible winning lines on the
 * board.
 *
 * This also makes it easy to check whether a player can win on their next move. If the player has
 * two stones on the board, add them together and subtract the sum from 15. If the result
 * corresponds to a square that is unoccupied, then placing a stone there would result in a win. For
 * example:
 *
 * - If a player has a stone in the center and the bottom-left corner, you can compute that the
 *   winning square would be `15 - (5 + 4) = 6`, which corresponds to the top-right corner. If that
 *   square is unoccupied, the player can win by placing a stone there.
 * - If a player has stones in the top-middle and lower-right squares, the computation would be
 *   `15 - (7 + 8) = 0`, which does not correspond to any square on the board, so there is no
 *   immediate winning move available.
 */
class MagicSquare {
  /**
   * Determines whether a player has won.
   *
   * @param {number[]} indices indices of the squares occupied by the player
   * @returns {boolean} whether the player has won
   */
  isWin(indices) {
    if (indices.length !== 3) {
      return false;
    }

    return indices
      .map(index => VALUES[index])
      .reduce((sum, value) => sum + value, 0) === WIN;
  }

  /**
   * Determines whether a player has a winning move.
   *
   * @param {number[]} attackerIndices indices of the squares occupied by the player
   * @param {number[]} validIndices indices of valid moves (empty squares)
   * @returns {number|null} the index of the winning move, or `null` if none is available
   */
  findWin(attackerIndices, validIndices) {
    if (attackerIndices.length !== 2) {
      return null;
    }

    const targetIndex = VALUES.indexOf(
      WIN - attackerIndices
        .map(index => VALUES[index])
        .reduce((sum, value) => sum + value, 0)
    );

    return validIndices.includes(targetIndex) ? targetIndex : null;
  }

  /**
   * Determines whether a contemplated move creates an opportunity for that player to win (a line
   * containing two of their marks and one empty square).
   *
   * @param {number} moveIndex the index of the contemplated move
   * @param {number} existingAttackerIndex the index of that player's other existing mark (not the
   * one that is about to disappear)
   * @param {number[]} defenderIndices the indices of the opponent's marks
   * @returns {boolean} whether the move creates a win opportunity
   */
  moveCreatesWinOpportunity(moveIndex, existingAttackerIndex, defenderIndices) {
    const moveValue = VALUES[moveIndex];
    const existingAttackerValue = VALUES[existingAttackerIndex];
    const defenderValues = defenderIndices.map(index => VALUES[index]);
    const targetValue = WIN - moveValue - existingAttackerValue;
    return !defenderValues.includes(targetValue);
  }
}

/**
 * The singleton instance of `MagicSquare`.
 */
const MAGIC_SQUARE = Object.freeze(new MagicSquare());

export { MAGIC_SQUARE };
