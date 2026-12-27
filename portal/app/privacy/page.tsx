import type { Metadata } from "next";
import Door from "@/components/Door";
import { SITE } from "@/lib/model";

export const metadata: Metadata = { title: "Privacy notice" };

export default function Page() {
  return (
    <Door wide title={<>Privacy <em>notice</em></>} lead="What this private network keeps about you, and who can see it.">
      <div className="prose">
        <h2>What we keep</h2>
        <p>The details, documents, submissions and messages you give us, and a record of sign-ins and of who opened or changed each record. We also count which pages your account opens, for how long, and any problems, and keep the ratings you choose to give. We delete these after 13 months.</p>
        <h2>Why</h2>
        <p>To assess your application, carry out suitable checks, introduce suitable parties, keep a record of any engagement and improve this service.</p>
        <h2>Who can see it</h2>
        <p>
          Authorised Base Aurum staff, who can open your account to read it but cannot act as you. Every visit is recorded. Other members never see your name, contact details, documents or submissions through
          this network unless you agree to share your name in a particular deal. They may see a summary that we write without
          identifying you.
        </p>
        <h2>How long, and your choices</h2>
        <p>
          We keep records for as long as they are needed for these purposes and to meet legal duties. You can ask to see,
          correct or delete your information at any time by sending us a message or writing to{" "}
          <a href="mailto:office@baseaurum.com">office@baseaurum.com</a>. Some records must be kept by law.
        </p>
        <p>
          This is a short summary. The full details are in our <a href={`${SITE}/legal/privacy`}>privacy policy</a>.
        </p>
      </div>
    </Door>
  );
}
