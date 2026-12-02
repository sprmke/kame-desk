import { Link } from "@tanstack/react-router";
import {
  IconActivityLog,
  IconArrowRight,
  IconCalendar,
  IconDocuments,
  IconPatients,
  IconPlus,
  IconPrint,
  IconReminders,
  IconReports,
  IconUser,
} from "@/components/icons";
import { ProductMark } from "@/components/brand/ProductMark";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Reveal } from "@/features/marketing/components/Reveal";

const CAPABILITIES = [
  {
    Icon: IconPatients,
    title: "Patient records",
    body: "Details, allergies, visits, and files on one timeline.",
  },
  {
    Icon: IconPrint,
    title: "Prescriptions",
    body: "Write, sign, and print from the visit.",
  },
  {
    Icon: IconDocuments,
    title: "Certificates and referrals",
    body: "Medical certificates and referral letters from your templates.",
  },
  {
    Icon: IconReminders,
    title: "Reminders and recalls",
    body: "SMS before each visit, and a nudge when a patient is due back.",
  },
  {
    Icon: IconCalendar,
    title: "Online booking",
    body: "A booking page with your hours and services.",
  },
  {
    Icon: IconUser,
    title: "Patient portal",
    body: "Patients see their own visits, documents, and invoices.",
  },
  {
    Icon: IconReports,
    title: "Reports",
    body: "Visits and revenue by day, month, and payer.",
  },
  {
    Icon: IconActivityLog,
    title: "Audit log",
    body: "Who changed what, and when, on every record.",
  },
] as const;

export function CapabilityIndex() {
  return (
    <section className="bg-background">
      <div className="mx-auto max-w-[1200px] px-4 py-20 sm:px-6 sm:py-28">
        <Reveal className="grid gap-6 lg:grid-cols-[1fr_1fr] lg:items-end">
          <h2 className="text-display-2 max-w-[16ch] text-heading">
            Everything else the desk needs.
          </h2>
          <p className="text-lead max-w-[44ch] text-muted-foreground lg:justify-self-end">
            The small jobs that fill a clinic day, built into the same workspace
            instead of a second app.
          </p>
        </Reveal>
        <ul className="mt-14 grid border-t border-border sm:grid-cols-2 lg:grid-cols-4">
          {CAPABILITIES.map(({ Icon, title, body }, i) => (
            <li
              key={title}
              className="group border-b border-border py-7 sm:px-6 sm:[&:nth-child(2n+1)]:ps-0 lg:[&:nth-child(2n+1)]:ps-6 lg:[&:nth-child(4n+1)]:ps-0"
            >
              <Reveal delay={(i % 4) * 0.04}>
                <span className="flex size-10 items-center justify-center rounded-sm bg-tonal-primary transition-transform duration-150 ease-theme group-hover:-translate-y-0.5">
                  <Icon className="size-5" aria-hidden />
                </span>
                <h3 className="mt-5 text-[16px] font-semibold text-heading">
                  {title}
                </h3>
                <p className="mt-1.5 text-pretty text-body-1 text-muted-foreground">
                  {body}
                </p>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

const FAQ = [
  [
    "Who is KameDesk for?",
    "A private clinic with one doctor and a secretary. Clinics with more doctors are on the roadmap.",
  ],
  [
    "Does it handle HMO billing?",
    "Yes. Record what the HMO covers on each invoice line, keep eligibility and LOAs next to the visit, and track each claim until it is paid.",
  ],
  [
    "Can the assistant change records on its own?",
    "It can do routine work like booking inside clinic hours. SOAP notes, prescriptions, billing, and patient messages always wait for your confirm, and every action is logged.",
  ],
  [
    "Can patients book online?",
    "Yes. Share your clinic's booking link. Patients pick from your open slots, and the booking shows up on your calendar.",
  ],
  [
    "How does the free trial work?",
    "Every plan starts with 14 days free. You do not need a card to create your clinic.",
  ],
  [
    "Can I use it on a phone?",
    "Yes. Every screen works on phones, tablets, and laptops.",
  ],
] as const;

export function FaqSection() {
  return (
    <section
      id="faq"
      className="scroll-mt-16 border-t border-border bg-background"
    >
      <div className="mx-auto grid max-w-[1200px] gap-10 px-4 py-20 sm:px-6 sm:py-28 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-20">
        <Reveal>
          <h2 className="text-display-2 text-heading">Questions</h2>
          <p className="text-lead mt-5 max-w-[34ch] text-muted-foreground">
            Still unsure? Start the trial and run one clinic day on it.
          </p>
        </Reveal>
        <Reveal delay={0.06}>
          <ul className="border-t border-border">
            {FAQ.map(([q, a]) => (
              <li key={q} className="border-b border-border">
                <Collapsible>
                  <CollapsibleTrigger className="group flex min-h-[64px] w-full items-center justify-between gap-6 py-4 text-start text-[17px] font-medium text-heading outline-none focus-visible:ring-2 focus-visible:ring-ring/40">
                    {q}
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-border text-muted-foreground transition-transform duration-200 ease-theme group-data-[state=open]:rotate-45">
                      <IconPlus className="size-4" aria-hidden />
                    </span>
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <p className="max-w-[60ch] pb-6 text-pretty text-body-1 text-muted-foreground sm:text-[16px] sm:leading-[26px]">
                      {a}
                    </p>
                  </CollapsibleContent>
                </Collapsible>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}

export function ClosingCta() {
  return (
    <section className="bg-background px-4 pb-20 sm:px-6 sm:pb-28">
      <Reveal className="mx-auto max-w-[1200px]">
        <div className="relative overflow-hidden rounded-xl bg-mk-brand px-6 py-14 text-white shadow-primary sm:px-14 sm:py-20">
          <ProductMark
            title=""
            variant="mono"
            className="pointer-events-none absolute -end-10 -bottom-16 size-[320px] text-white/8 sm:size-[420px]"
          />
          <div className="relative max-w-2xl">
            <h2 className="text-display-2 text-white">
              Open tomorrow's clinic on KameDesk.
            </h2>
            <p className="text-lead mt-5 max-w-[44ch] text-white">
              Set up your clinic, hours, and services in a few minutes. Your
              first 14 days are free.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Button
                size="lg"
                variant="secondary"
                asChild
                className="group bg-white text-[var(--primary-strong)] shadow-theme-md hover:bg-white/92"
              >
                <Link to="/register">
                  Start free trial
                  <IconArrowRight className="transition-transform duration-150 ease-theme group-hover:translate-x-0.5" />
                </Link>
              </Button>
              <Button
                size="lg"
                variant="text"
                asChild
                className="text-white hover:bg-white/10"
              >
                <Link to="/login">Sign in</Link>
              </Button>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
