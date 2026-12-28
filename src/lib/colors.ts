/**
 * 참여자 색 10개. 방 인원수가 N이면 앞에서부터 N개를 쓴다.
 * DB(participants.color)에는 key를 저장한다.
 *
 * 앞의 5개는 한 가지 색, 뒤의 5개는 가운데 색이 다른 두 겹이다. 색각 이상이 있어도
 * 모양과 밝기로 구별되도록 골랐다. 순서를 바꾸면 이미 만든 방의 색이 달라진다.
 */
export const PARTICIPANT_COLORS = [
  { key: "red", name: "빨강", light: ["#cf1322"], dark: ["#e0484d"] },
  { key: "blue", name: "파랑", light: ["#0a45b8"], dark: ["#4a82f7"] },
  { key: "green", name: "초록", light: ["#2f9c6c"], dark: ["#83eebb"] },
  { key: "purple", name: "보라", light: ["#a765f0"], dark: ["#c6a9ff"] },
  { key: "orange", name: "주황", light: ["#e06c00"], dark: ["#ff9d0a"] },
  { key: "pink", name: "분홍", light: ["#ad0f70", "#ffa3c6"], dark: ["#f762b9", "#4a1535"] },
  { key: "sky", name: "하늘", light: ["#0588ba", "#bdeeff"], dark: ["#5cbcee", "#2f6680"] },
  { key: "brown", name: "갈색", light: ["#543018", "#b58c68"], dark: ["#d79863", "#6e3f1f"] },
  { key: "yellow", name: "노랑", light: ["#846500", "#ffd743"], dark: ["#ffdc1f", "#86690a"] },
  { key: "gray", name: "회색", light: ["#454a55", "#f1f2f5"], dark: ["#dfe4ec", "#46494e"] },
] as const;
