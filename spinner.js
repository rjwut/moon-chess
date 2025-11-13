/**
 * A "spinner" control that allows the user to increment or decrement an integer value within a
 * specified range by clicking buttons. Values can optionally be assigned display labels.
 */
class Spinner {
  #el;
  #value;
  #minValue;
  #maxValue;
  #minusButton;
  #plusButton;
  #labels;

  /**
   * Initializes the `Spinner`.
   *
   * @param {HTMLElement} container the element containing the spinner control elements
   * @param {number} initialValue the initial value
   * @param {number} minValue the smallest valid value
   * @param {number} maxValue the largest valid value
   * @param {string[]} [labels] optional display labels for the values
   */
  constructor(container, initialValue, minValue, maxValue, labels) {
    this.#el = container.querySelector('span');
    this.#minValue = minValue;
    this.#maxValue = maxValue;
    this.#labels = labels;
    const buttons = container.querySelectorAll('button');
    this.#minusButton = buttons[0];
    this.#plusButton = buttons[1];
    this.#minusButton.addEventListener('click', () => {
      this.#change(-1);
    });
    this.#plusButton.addEventListener('click', () => {
      this.#change(1);
    });
    this.#setValue(initialValue);
  }

  /**
   * @returns {number} the current value
   */
  get value() {
    return this.#value;
  }

  /**
   * Invoked when the user clicks a button to change the value.
   *
   * @param {number} delta the amount to add to the value, either `-1` or `1`
   */
  #change(delta) {
    const newValue = this.#value + delta;

    if (newValue >= this.#minValue && newValue <= this.#maxValue) {
      this.#setValue(newValue);
    }
  }

  /**
   * Sets the control's value and updates the UI.
   *
   * @param {number} value the new value
   */
  #setValue(value) {
    this.#value = value;
    this.#el.textContent = this.#labels?.[this.#value] ?? this.#value;
    this.#minusButton.disabled = this.#value === this.#minValue;
    this.#plusButton.disabled = this.#value === this.#maxValue;
  }
}

export { Spinner };
