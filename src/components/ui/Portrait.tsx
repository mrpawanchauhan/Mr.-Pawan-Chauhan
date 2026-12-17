/** The two portraits under public/images, both shipped as PNG */
const SOURCES = {
  default: { name: "portrait", width: 2048, height: 2048 },
  belief: { name: "portrait-belief", width: 1792, height: 2390 },
} as const;

interface PortraitProps {
  variant?: keyof typeof SOURCES;
  /** Empty by default: most placements sit beside the name, so the photo is decorative */
  alt?: string;
  className?: string;
  pictureClassName?: string;
}

/** Lazy-loaded portrait photo */
export const Portrait = ({ variant = "default", alt = "", className, pictureClassName }: PortraitProps) => {
  const { name, width, height } = SOURCES[variant];
  const src = `${import.meta.env.BASE_URL}images/${name}.png`;
  return (
    <picture className={pictureClassName}>
      <img src={src} alt={alt} width={width} height={height} loading="lazy" decoding="async" className={className} />
    </picture>
  );
};
