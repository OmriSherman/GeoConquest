const OWNED_COLORS = [
  '#FF6B6B', '#FFD93D', '#6BCB77', '#4D96FF', '#FF6EC7',
  '#FF8C42', '#45B7D1', '#96CEB4', '#DDA0DD', '#98D8C8',
  '#F7DC6F', '#82E0AA', '#85C1E9', '#F1948A', '#BB8FCE',
  '#73C6B6', '#F0B27A', '#AED6F1', '#D7BDE2', '#A3E4D7',
  '#FAD7A0', '#A9CCE3', '#D5F5E3', '#FADBD8', '#D6EAF8',
];

export function getCountryColor(cca2: string): string {
  let hash = 0;
  for (let i = 0; i < cca2.length; i++) {
    hash = (hash * 31 + cca2.charCodeAt(i)) % OWNED_COLORS.length;
  }
  return OWNED_COLORS[Math.abs(hash)];
}
