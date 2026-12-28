/** 복사했으면 true. https나 localhost가 아니거나 앱 안의 브라우저면 막혀 있을 수 있다. */
export async function copyText(value: string) {
  try {
    await navigator.clipboard.writeText(value);
    return true;
  } catch {
    return false;
  }
}
