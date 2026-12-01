import { Fragment } from "react";

/**
 * Renders a dictionary string where *words between asterisks* get the accent face
 * (italic serif), like a hand-set word on a milonga poster: "Go where *porteños* dance."
 */
export function AccentText({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\*[^*]+\*)/g).map((part, index) =>
        part.startsWith("*") && part.endsWith("*") && part.length > 2 ? (
          <span key={index} className="font-accent">
            {part.slice(1, -1)}
          </span>
        ) : (
          <Fragment key={index}>{part}</Fragment>
        ),
      )}
    </>
  );
}
