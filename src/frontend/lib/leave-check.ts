// 적용하지 않은 투표가 있을 때 다른 페이지로 가도 되는지 물어보는 곳.
// 투표 화면이 검사하는 함수를 걸어 두고, 페이지를 옮기는 쪽이 부른다.

let check: (() => boolean) | null = null;

export function setLeaveCheck(next: (() => boolean) | null) {
  check = next;
}

/** 옮겨도 되면 true. 물어볼 것이 없으면 묻지 않는다. */
export function confirmLeave() {
  return check?.() ?? true;
}
