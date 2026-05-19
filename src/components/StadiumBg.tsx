type StadiumBgProps = {
  seed?: string;
};

export function StadiumBg({ seed = "persib-stadium" }: StadiumBgProps) {
  return (
    <div className="absolute inset-0 overflow-hidden">
      <img
        src={`https://picsum.photos/seed/${seed}/1600/900`}
        alt=""
        className="block h-full w-full object-cover"
        style={{ filter: "saturate(0.7) contrast(1.05) brightness(0.6)" }}
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, rgba(30,58,138,0.35) 0%, rgba(15,23,42,0.45) 60%, rgba(15,23,42,0.95) 100%)",
          mixBlendMode: "multiply",
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background: "radial-gradient(60% 50% at 50% 30%, rgba(30,58,138,0.4), transparent 70%)",
        }}
      />
      <div className="grain" />
    </div>
  );
}
