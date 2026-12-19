/**
 * A filled wave that repeats every `length`, so sliding it by one `length` loops without a jump.
 * `y` is the water line, `height` the curve strength (negative starts with a dip), `bottom` the floor.
 */
export function wavePath({
  y,
  height,
  length,
  width,
  bottom,
}: {
  y: number;
  height: number;
  length: number;
  width: number;
  bottom: number;
}) {
  const curve = ` q${length / 4} ${-height} ${length / 2} 0 t${length / 2} 0`;
  return `M0 ${y}${curve.repeat(width / length)} V${bottom} H0 Z`;
}
