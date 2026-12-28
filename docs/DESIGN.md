# "그때" 디자인 원칙

느낌은 아이폰 기본 캘린더 앱처럼 조용하고 익숙하게. 애플의 아이콘, 이미지, 글꼴 파일은 쓰지 않고 분위기와 원칙만 참고한다. 기능은 `SPEC.md`가 기준이다.

## 조사에서 가져온 것

| 본 것 | 가져온 원칙 |
|---|---|
| 아이폰 캘린더 월 보기 | 왼쪽 위에 크고 굵은 달 제목. 요일은 작은 회색. 칸 테두리 없이 주마다 얇은 가로선만. 오늘은 빨간 동그라미 |
| 아이폰 캘린더 일정 추가 시트 | 아래에서 올라오는 둥근 시트, 왼쪽에 이름 오른쪽에 값이 있는 줄, 줄 사이 얇은 선 |
| HIG 시트 | 뒤 화면을 계속 만져야 하면 화면을 막지 않는 시트를 쓴다. 손잡이를 두고, 아래로 밀어서도 버튼으로도 닫을 수 있게. 시트는 한 번에 하나만 |
| HIG 버튼 | 누르는 곳은 44px 이상. 눌린 모습이 꼭 있어야 한다. 눈에 띄는 버튼은 한 화면에 하나. 되돌릴 수 없는 버튼은 기본 버튼으로 두지 않는다 |
| HIG 글자 | 큰 제목 34, 제목 22, 본문 17, 보조 15, 작은 글자 13. 11보다 작게 쓰지 않는다. 얇은 굵기는 쓰지 않는다 |
| HIG 손쉬운 사용 | 색만으로 뜻을 전하지 않는다. 손짓으로 하는 일은 버튼으로도 할 수 있게 한다 |
| When2meet | 로그인 없이 바로 쓰는 것은 좋다. 칸이 작고 설명을 읽어야 쓸 수 있는 점은 피한다 |
| 캘링, 캘모아 | 달력 위에 바로 현황을 겹쳐 보여 주고, 한 번 눌러 고른다 |

## 색

값은 `src/app/globals.css`에 있고 밝은 화면과 어두운 화면이 한 쌍이다.

- 화면은 흰색과 검은 글자, 회색 두 가지로 만든다. 큰 버튼도 검은색이다(어두운 화면에서는 흰색).
- 빨강은 오늘 날짜에만 쓴다. 틀린 입력과 "방 끝내기"의 빨강은 조금 더 어두운 다른 빨강이다.
- 노랑은 "나"와 관련된 것에만 쓴다: 내가 고른 칸, 참여자 목록의 "나" 표시, 나만 알아야 하는 관리자 비밀번호. 홈 화면의 예시 달력에서는 모두가 되는 날에 쓴다.
- 글자는 배경과 4.5:1 이상으로 대비를 둔다.

## 사람 색 10개

값은 `src/lib/colors.ts`에 있다.

- 앞의 5개(빨강, 파랑, 초록, 보라, 주황)는 한 가지 색으로 채운 점, 뒤의 5개(분홍, 하늘, 갈색, 노랑, 회색)는 가운데 색이 다른 두 겹 점이다. 색이 비슷해 보여도 모양으로 구별된다.
- 적록, 청황 색각 이상을 흉내 낸 계산에서 가장 비슷한 두 색의 거리를 4에서 9 이상으로 벌렸다(같은 모양끼리 비교, OKLab 거리 ×100).
- 흰 배경에서 테두리 색 대비는 모두 3:1 이상이다.
- 닉네임이나 색 이름을 함께 볼 수 있는 곳을 항상 둔다.

## 글꼴

- 아이폰과 맥은 시스템 글꼴, 안드로이드와 윈도우는 Pretendard(OFL 라이선스)를 쓴다. 애플 기기에서는 글꼴 파일을 내려받지 않는다.
- 글자를 입력하는 칸은 17px이다. 16px보다 작으면 아이폰이 화면을 확대한다.

## 배치와 움직임

- 화면 옆 여백은 20px. 달력만 조금 더 넓게 쓴다. 묶음은 상자 대신 여백과 얇은 선으로 나눈다.
- 큰 버튼은 화면 너비를 채우고 높이는 52px이다.
- "적용하기"는 항상 화면 맨 아래 같은 자리에 있다. 적용할 것이 있을 때만 진해진다. 오전·오후 시트는 이 버튼을 가리지 않고 그 위에서 올라온다.
- 시트가 누른 날짜를 가리면 화면을 저절로 올린다.
- 움직임은 시트가 올라오고 내려갈 때와 버튼을 누를 때만 쓴다. "동작 줄이기"를 켠 기기에서는 끈다.
- 컴퓨터에서는 달력을 왼쪽, 순위를 오른쪽에 둔다.

## 문구

- 짧은 해요체. 무엇을 하면 되는지부터 말한다.
- 버튼에는 누르면 일어나는 일을 적는다. "저장"과 "적용"을 섞지 않고 "적용"으로 통일한다.
- 오류는 무엇이 안 됐고 어떻게 하면 되는지 말한다.

## 참고한 자료

- [Apple HIG: Sheets](https://developer.apple.com/design/human-interface-guidelines/sheets), [Buttons](https://developer.apple.com/design/human-interface-guidelines/buttons), [Typography](https://developer.apple.com/design/human-interface-guidelines/typography), [Layout](https://developer.apple.com/design/human-interface-guidelines/layout), [Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility), [Dark Mode](https://developer.apple.com/design/human-interface-guidelines/dark-mode)
- [MacRumors: iOS 18 캘린더 월 보기](https://www.macrumors.com/2024/06/18/ios-18-whats-new-in-the-calendar-app/), [9to5Mac: iOS 27 캘린더 일정 추가 화면](https://9to5mac.com/2026/09/03/apples-calendar-app-in-ios-27-has-brand-new-design-for-key-features/)
- [When2meet](https://www.when2meet.com/), [캘링 분석(uibowl)](https://brunch.co.kr/@uibowl/310), [캘모아](https://apps.apple.com/kr/app/id6758488625)
