"use client";

import Link from "next/link";
import { MessagePage } from "@/components/ui/message-page";

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  return (
    <MessagePage
      code="500 // APPLICATION ERROR"
      title="Something went wrong"
      message="This view stopped because of an unexpected error. Try again, or go back to the home page."
      detail={error.digest && `Reference: ${error.digest}`}
    >
      <button type="button" onClick={reset} className="brutal-btn brutal-btn-primary">
        TRY AGAIN
      </button>
      <Link href="/" className="brutal-btn">
        BACK TO HOME
      </Link>
    </MessagePage>
  );
}
