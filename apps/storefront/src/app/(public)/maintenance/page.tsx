import LogoSquare from "@/components/logo-square";
import { Button } from "@shop/ui/components/button";
import { ClockIcon, WrenchIcon } from "lucide-react";

export const metadata = { title: 'Store unavailable', description: 'Temporarily unavailable.', robots: { index: false, follow: false } };


const siteName = process.env.SITE_NAME || process.env.COMPANY_NAME || "Shoppier";

type Mode = "scheduled" | "unavailable" | "closed";

const VIEW: Record<Mode, { icon: typeof ClockIcon; title: string; body: string }> = {
  scheduled: { icon: WrenchIcon, title: "Scheduled maintenance", body: "We're performing scheduled maintenance to improve your experience. We'll be back shortly." },
  unavailable: { icon: ClockIcon, title: "Temporarily unavailable", body: "Our store is temporarily unavailable. Please try again in a moment." },
  closed: { icon: ClockIcon, title: "Store unavailable", body: "This store isn't available right now." },
};

export default async function MaintenancePage(props: { searchParams?: Promise<{ mode?: string; returnTime?: string }> }) {
  const searchParams = await props.searchParams;
  const raw = searchParams?.mode ?? "scheduled";
  const mode: Mode = raw === "unavailable" || raw === "closed" ? raw : "scheduled";
  const { icon: Icon, title, body } = VIEW[mode];
  const returnTime = searchParams?.returnTime;

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 px-4 text-center">
      <div className="flex items-center gap-2">
        <LogoSquare />
        <span className="text-sm font-medium uppercase tracking-wide">{siteName}</span>
      </div>
      <Icon className="h-10 w-10 text-muted-foreground" />
      <div>
        <h1 className="text-3xl font-bold">{title}</h1>
        <p className="mt-3 max-w-md text-muted-foreground">{body}</p>
        {mode === "scheduled" && returnTime ? <p className="mt-2 text-sm text-muted-foreground">Expected back: {returnTime}</p> : null}
        {mode === "scheduled" ? <p className="mt-2 text-sm text-muted-foreground">Thanks for your patience.</p> : null}
      </div>
      <div className="flex flex-wrap justify-center gap-3">
        {mode === "unavailable" ? <form action=""><Button type="submit" variant="outline">Try again</Button></form> : null}
        <p className="text-sm text-muted-foreground">Need help? Contact: support@example.com</p>
      </div>
    </main>
  );
}
