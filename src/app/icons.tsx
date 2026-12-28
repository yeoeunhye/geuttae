// 직접 그린 단순한 선 아이콘. 뜻은 버튼의 글자나 aria-label이 전한다.

function Icon({ path, className = "size-5" }: { path: string; className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`${className} shrink-0`}
    >
      <path d={path} />
    </svg>
  );
}

type IconProps = { className?: string };

export const ChevronLeft = (props: IconProps) => (
  <Icon path="M15 5l-7 7 7 7" {...props} />
);
export const ChevronRight = (props: IconProps) => (
  <Icon path="M9 5l7 7-7 7" {...props} />
);
export const Check = (props: IconProps) => (
  <Icon path="M5 12.5l4.5 4.5L19 7.5" {...props} />
);
export const Close = (props: IconProps) => (
  <Icon path="M7 7l10 10M17 7L7 17" {...props} />
);
export const Minus = (props: IconProps) => <Icon path="M6 12h12" {...props} />;
export const Plus = (props: IconProps) => (
  <Icon path="M6 12h12M12 6v12" {...props} />
);
