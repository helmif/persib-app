type HeadlineSize = "xl" | "lg" | "md" | "sm";

type HeadlineBlockProps = {
  eyebrow?: string;
  headline: string;
  mirror?: string;
  align?: "left" | "center" | "right";
  size?: HeadlineSize;
  maxWidth?: number;
};

const FS: Record<HeadlineSize, number> = { xl: 88, lg: 64, md: 44, sm: 32 };

export function HeadlineBlock({
  eyebrow,
  headline,
  mirror,
  align = "left",
  size = "lg",
  maxWidth,
}: HeadlineBlockProps) {
  const fs = FS[size];
  const mirrorFs = Math.max(14, fs * 0.32);
  const itemsAlign = align === "center" ? "items-center" : align === "right" ? "items-end" : "items-start";
  return (
    <div className={`flex flex-col gap-2 ${itemsAlign}`} style={{ textAlign: align, maxWidth }}>
      {eyebrow ? (
        <div
          className="font-body text-champion-gold"
          style={{
            fontSize: 11,
            letterSpacing: "0.24em",
            textTransform: "uppercase",
            fontWeight: 600,
            marginBottom: 6,
          }}
        >
          {eyebrow}
        </div>
      ) : null}
      <h1
        className="font-display m-0 text-white"
        style={{
          fontSize: fs,
          lineHeight: 1.02,
          fontWeight: 700,
          letterSpacing: "-0.025em",
          textWrap: "balance",
        }}
      >
        {headline}
      </h1>
      {mirror ? (
        <p
          className="font-display m-0 english-mirror"
          style={{ fontSize: mirrorFs, lineHeight: 1.2 }}
        >
          {mirror}
        </p>
      ) : null}
    </div>
  );
}
