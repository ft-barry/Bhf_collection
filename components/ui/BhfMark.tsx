export default function BhfMark({
  tone = "espresso",
  className = "h-6 w-6",
}: {
  tone?: "espresso" | "cream";
  className?: string;
}) {
  const color = tone === "cream" ? "#F2EBDA" : "#382418";

  return (
    <span
      aria-hidden="true"
      className={`inline-block shrink-0 ${className}`}
      style={{
        backgroundColor: color,
        maskImage: "url('/images/brand/BHF-logo.png')",
        WebkitMaskImage: "url('/images/brand/BHF-logo.png')",
        maskSize: "contain",
        WebkitMaskSize: "contain",
        maskRepeat: "no-repeat",
        WebkitMaskRepeat: "no-repeat",
        maskPosition: "center",
        WebkitMaskPosition: "center",
      }}
    />
  );
}
