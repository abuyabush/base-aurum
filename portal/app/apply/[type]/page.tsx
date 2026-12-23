import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { apply } from "@/actions/account";
import Door from "@/components/Door";
import Form from "@/components/Form";
import { Input } from "@/components/ui";
import { isType, SITE, TYPES } from "@/lib/model";

export const metadata: Metadata = { title: "Apply to join" };

export default async function Page({ params }: { params: Promise<{ type: string }> }) {
  const { type } = await params;
  if (!isType(type)) notFound();
  return (
    <Door
      wide
      title={TYPES[type].label}
      lead={<>Tell us who you are. Please leave out exact locations, quantities and prices for now; you can add details privately once you have signed in. <Link href="/apply">Change category</Link></>}
    >
      <Form
        action={apply}
        submit="Send application"
        done={
          <div className="alert">
            <h3>Thank you. Your application has been received.</h3>
            <p>
              Sign in with the email address and password you chose to complete your private profile. Applying is an
              expression of interest; access to opportunities follows once we have reviewed and approved your account.
            </p>
            <p style={{ marginTop: 14 }}>
              <Link className="btn" href="/login">
                Sign in
              </Link>
            </p>
          </div>
        }
      >
        <input type="hidden" name="type" value={type} />
        <div className="hp" aria-hidden="true">
          <label htmlFor="website">Website</label>
          <input id="website" name="website" tabIndex={-1} autoComplete="off" />
        </div>
        <Input name="contact" label="Your full name" auto="name" required />
        <Input name="name" label="Company or organisation" auto="organization" hint="If you work alone, use your own name." required />
        <Input name="email" label="Email address" type="email" auto="email" required />
        <Input name="phone" label="Telephone or WhatsApp" type="tel" auto="tel" max={60} />
        <Input name="country" label="Country" auto="country-name" required max={80} />
        <Input name="password" label="Choose a password" type="password" auto="new-password" hint="At least 12 characters. A few unrelated words work well." required />
        <Input name="about" label="What do you do, and what are you hoping for?" long required max={2000} />
        <label className="tick wide">
          <input type="checkbox" name="agree" value="yes" required />
          <span>
            I have read the{" "}
            <Link href="/privacy" target="_blank">
              privacy notice
            </Link>
            , I accept the{" "}
            <a href={`${SITE}/legal/network-terms`} target="_blank" rel="noopener">
              membership terms
            </a>
            , and the information I give is true.
          </span>
        </label>
      </Form>
    </Door>
  );
}
