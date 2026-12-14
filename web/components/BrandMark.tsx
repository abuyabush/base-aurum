/* eslint-disable @next/next/no-img-element */
// Logo for dark backgrounds: BA monogram + BASE AURUM wordmark.
// Source files and usage rules: public/brand/README.md.
export default function BrandMark({ monogram = true }: { monogram?: boolean }) {
  return (
    <>
      {monogram && <img className="mono" src="/brand/ba-monogram-gold.svg" alt="" width={34} height={34} />}
      <img className="wordmark" src="/brand/wordmark-gold-accent.svg" alt="Base Aurum" width={200} height={17} />
    </>
  );
}
