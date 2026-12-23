import type { Metadata } from "next";
import { redirect } from "next/navigation";
import QRCode from "qrcode";
import { logout, verifyCode } from "@/actions/account";
import Door from "@/components/Door";
import Form from "@/components/Form";
import { Input } from "@/components/ui";
import { getSession } from "@/lib/auth";
import { newTotpSecret } from "@/lib/crypto.mjs";
import { one, run } from "@/lib/db";

export const metadata: Metadata = { title: "Two-step sign-in" };

export default async function Page() {
  const s = await getSession();
  if (!s) redirect("/login");
  if (s.user.totp_on && s.mfa) redirect("/account");
  let secret = "";
  let qr = "";
  if (!s.user.totp_on) {
    // Kept until it is confirmed, so reloading does not break a half-done setup.
    if (!s.user.totp) run("UPDATE users SET totp=? WHERE id=? AND totp=''", newTotpSecret(), s.user.id);
    secret = one<{ totp: string }>("SELECT totp FROM users WHERE id=?", s.user.id)!.totp;
    qr = await QRCode.toDataURL(`otpauth://totp/Base%20Aurum:${encodeURIComponent(s.user.email)}?secret=${secret}&issuer=Base%20Aurum`, { margin: 0, width: 360 });
  }
  return (
    <Door
      title={secret ? <>Protect your <em>account</em></> : <>One more <em>step</em></>}
      lead={secret ? "Scan this with an authenticator app on your phone, such as Google Authenticator or Microsoft Authenticator. Then type the six numbers it shows." : "Open your authenticator app and type the six numbers it shows for Base Aurum."}
    >
      {secret && (
        <>
          <img className="qr" src={qr} alt="Setup code for your authenticator app" />
          <p className="hint" style={{ margin: "14px 0 6px" }}>
            Can&apos;t scan it? Type this key into the app instead:
          </p>
          <p className="code" style={{ marginBottom: 24 }}>
            {secret.match(/.{1,4}/g)!.join(" ")}
          </p>
        </>
      )}
      <Form action={verifyCode} submit={secret ? "Turn on" : "Continue"} className="form slim">
        <Input name="code" label="Six-number code" auto="one-time-code" required max={7} />
      </Form>
      <form action={logout} className="after">
        <button className="link">Sign out</button>
      </form>
    </Door>
  );
}
