import { notFound } from "next/navigation";
import { AvatarPreviewClient } from "./AvatarPreviewClient";

export default function AvatarPreviewPage() {
  // Alleen beschikbaar op localhost tijdens het ontwikkelen (nooit op live productie)
  if (process.env.NODE_ENV !== "development") {
    notFound();
  }

  return <AvatarPreviewClient />;
}
