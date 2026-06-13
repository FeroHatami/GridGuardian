export function pct(value: number, digits = 0): string {
  return `${(value * 100).toFixed(digits)}%`;
}

export function loading(value: number): string {
  return `${value.toFixed(2)}x`;
}

export function mw(value: number): string {
  return `${value.toLocaleString()} MW`;
}

export function titleCase(value: string): string {
  return value
    .replaceAll("_", " ")
    .split(" ")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

