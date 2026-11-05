import { COR_STATUS, ICONE_STATUS, nome } from "@/lib/formato";

export function Status({ valor }: { valor: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span
        aria-hidden
        className="inline-flex size-4 items-center justify-center rounded-full text-[10px] font-bold text-black"
        style={{ background: COR_STATUS[valor] }}
      >
        {ICONE_STATUS[valor]}
      </span>
      {nome(valor)}
    </span>
  );
}
