/**
 * 참여자 색 10개. 방 인원수가 N이면 앞에서부터 N개를 쓴다.
 * DB(participants.color)에는 key를 저장한다.
 *
 * 메인 색인 안개 파랑과 헷갈리지 않게 파랑과 하늘은 쓰지 않는다. 앞의 5개는 한 가지 색,
 * 뒤의 5개는 가운데 색이 다른 두 겹이라, 색각 이상이 있어도 모양과 밝기로 구별된다.
 * 순서를 바꾸면 이미 만든 방의 색이 달라진다.
 */
export const PARTICIPANT_COLORS = [
  { key: "purple", name: "보라", light: ["#8e54ac"], dark: ["#dba3ff"] },
  { key: "orange", name: "주황", light: ["#ce7700"], dark: ["#eb9942"] },
  { key: "green", name: "초록", light: ["#5da07b"], dark: ["#9ee3bb"] },
  { key: "black", name: "검정", light: ["#303236"], dark: ["#d7dce6", "#030508"] },
  { key: "red", name: "빨강", light: ["#b3383a"], dark: ["#d45664"] },
  { key: "pink", name: "분홍", light: ["#863668", "#eab2c7"], dark: ["#fe92cb", "#512636"] },
  { key: "mint", name: "민트", light: ["#229891", "#b1ebdd"], dark: ["#7cdcd3", "#41635b"] },
  { key: "brown", name: "갈색", light: ["#522d1c", "#ab8a6e"], dark: ["#aa7b5b", "#4c290a"] },
  { key: "yellow", name: "노랑", light: ["#826d19", "#f1d06b"], dark: ["#fedd68", "#705b08"] },
  { key: "gray", name: "회색", light: ["#4a4d52", "#eff1f4"], dark: ["#7b8086", "#e4e8ee"] },
] as const;
