/** 둘 중 하나를 고르는 칸. 처음에는 앞의 것이 골라져 있다. */
export function Segments({
  name,
  options,
}: {
  name: string;
  options: { value: string; title: string }[];
}) {
  return (
    <div className="mt-2 grid grid-cols-2 gap-2">
      {options.map(({ value, title }, index) => (
        <label
          key={value}
          className="press grid h-12 cursor-pointer place-items-center rounded-xl border border-line has-checked:border-main has-checked:bg-pick has-checked:font-bold has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-main"
        >
          <input
            type="radio"
            name={name}
            value={value}
            defaultChecked={index === 0}
            className="sr-only"
          />
          {title}
        </label>
      ))}
    </div>
  );
}
