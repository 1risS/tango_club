import type { Dictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import { PRICE_USD } from "@/lib/site";

export function FaqList({ items }: { items: Dictionary["faq"]["items"] }) {
  return (
    <div data-reveal-group className="divide-y divide-line border-y border-line">
      {items.map((item) => (
        <details key={item.q} data-reveal-item className="group py-5">
          <summary className="flex cursor-pointer items-start justify-between gap-6 text-lg font-medium text-foreground md:text-xl">
            {item.q}
            <span
              className="mt-1 text-2xl leading-none text-muted transition-transform duration-200 group-open:rotate-45"
              aria-hidden="true"
            >
              +
            </span>
          </summary>
          <p className="mt-3 max-w-3xl text-base leading-7 text-muted md:text-lg md:leading-8">
            {fill(item.a, { price: PRICE_USD })}
          </p>
        </details>
      ))}
    </div>
  );
}
