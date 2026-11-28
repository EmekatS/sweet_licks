import Link from "next/link";
import { Suspense } from "react";
import { buttonClassName } from "@/components/ui/Button";
import { getCurrentUser } from "@/lib/session";

const ctaButtonClassName = "px-7";

function SignedOutActions() {
  return (
    <>
      <p className="max-w-xl text-pretty text-body-lg text-on-soft-pink/90">
        Create an account to save your delivery address, or jump straight into
        today&rsquo;s freshly baked menu.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
        <Link
          href="/sign-up?next=%2F"
          className={buttonClassName(
            "primary",
            `${ctaButtonClassName} animate-cta-pulse`,
          )}
        >
          Sign Up
        </Link>
        <Link
          href="/sign-in?next=%2F"
          className={buttonClassName("outline", ctaButtonClassName)}
        >
          Sign In
        </Link>
      </div>
    </>
  );
}

async function GetStartedActions() {
  const user = await getCurrentUser();

  if (!user) {
    return <SignedOutActions />;
  }

  return (
    <>
      <p className="max-w-xl text-pretty text-body-lg text-on-soft-pink/90">
        Jump straight into today&rsquo;s freshly baked menu and we&rsquo;ll bring
        it to your door.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
        <Link
          href="/menu"
          className={buttonClassName(
            "primary",
            `${ctaButtonClassName} animate-cta-pulse`,
          )}
        >
          Order Now
        </Link>
      </div>
    </>
  );
}

export function GetStarted() {
  return (
    <section className="w-full bg-soft-pink px-6 py-16">
      <div className="mx-auto flex max-w-4xl flex-col items-center gap-6 text-center">
        <h2 className="text-balance text-headline-lg-mobile text-on-soft-pink md:text-headline-lg">
          Ready for something sweet?
        </h2>

        <Suspense fallback={<SignedOutActions />}>
          <GetStartedActions />
        </Suspense>
      </div>
    </section>
  );
}
