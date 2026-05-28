import numeral from "numeral"

export function toThousands(num) {
  return numeral(num).format("0,0.[00]")
}
