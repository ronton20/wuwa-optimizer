/** Clicking node N sets the sequence to SN (up or down); clicking the last lit node clears everything. */
export function nextSequence(current: number, clicked: number) {
  return clicked === current ? 0 : clicked;
}
