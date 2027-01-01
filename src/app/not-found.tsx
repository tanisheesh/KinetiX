import type { Metadata } from "next";
import Link from "next/link";
import { MessagePage } from "@/components/ui/message-page";

export const metadata: Metadata = {
  title: "Page Not Found",
  description: "This KinetiX page does not exist.",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <MessagePage
      code="404 // NO ECHO RETURNED"
      title="This page does not exist"
      message="The link may be old, or the address has a typo."
    >
      <Link href="/" className="brutal-btn brutal-btn-primary">
        BACK TO HOME
      </Link>
      <Link href="/playground" className="brutal-btn">
        OPEN 3D STAGE
      </Link>
    </MessagePage>
  );
}
