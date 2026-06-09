import { MaskHeading } from "@/components/motion/mask-heading";

/**
 * The recurring magazine section header: a small sage kicker sitting above a
 * large serif word ("Commercial / Projects").
 */
export function SectionLabel({
  kicker,
  title,
  className = "",
  align = "left",
}: {
  kicker: string;
  title: string;
  className?: string;
  align?: "left" | "center";
}) {
  return (
    <div className={`${align === "center" ? "text-center" : ""} ${className}`}>
      <p className="kicker mb-3 text-sage">{kicker}</p>
      <MaskHeading
        className="font-display text-sage-deep display-md"
        lines={[title]}
      />
    </div>
  );
}
