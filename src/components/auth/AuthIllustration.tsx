import Image from "next/image";

export function AuthIllustration() {
  return (
    <Image
      src="/images/auth/pastry-box.png"
      alt="Sweet Licks pastry delivery box with cupcake, donut, and iced tea"
      width={800}
      height={600}
      className="h-auto w-full rounded-lg object-cover"
    />
  );
}
