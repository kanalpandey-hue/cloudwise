
import Link from "next/link";

const features = [
  {
    number: "01",
    title: "Plan Your Cloud Setup",
    description:
      "Define your application, users, storage and traffic requirements. Get explainable service and deployment recommendations.",
    href: "/workload",
    action: "Start planning",
    tag: "GET STARTED",
    icon: "☁",
  },
  {
    number: "02",
    title: "Compare Your Options",
    description:
      "Compare saved workloads, infrastructure costs and recommendations side by side.",
    href: "/scenarios",
    action: "Compare plans",
    tag: "DECISION SUPPORT",
    icon: "⇄",
  },
  {
    number: "03",
    title: "Understand Server Scaling",
    description:
      "Simulate changing demand, instance provisioning, excess capacity and potential SLA breaches.",
    href: "/elasticity",
    action: "Explore scaling",
    tag: "ELASTICITY",
    icon: "↗",
  },
  {
    number: "04",
    title: "Explore Network Design",
    description:
      "Understand public and private subnets, IP allocation, routing and firewall access rules.",
    href: "/network",
    action: "Explore networks",
    tag: "NETWORK DESIGN",
    icon: "◎",
  },
  {
    number: "05",
    title: "Monitor System Health",
    description:
      "Inspect application availability, database connectivity, saved scenarios and estimated costs.",
    href: "/monitoring",
    action: "View monitoring",
    tag: "OBSERVABILITY",
    icon: "⌁",
  },
  {
    number: "06",
    title: "Understand the Decisions",
    description:
      "Explore the rules, pricing assumptions and calculations behind CloudWise recommendations.",
    href: "/simulator",
    action: "Explore decision logic",
    tag: "TRANSPARENCY",
    icon: "⌘",
  },
];

const steps = [
  {
    number: "01",
    title: "Describe your workload",
    description:
      "Enter your application type, expected users, storage, traffic and infrastructure requirements.",
  },
  {
    number: "02",
    title: "Evaluate cloud options",
    description:
      "CloudWise applies decision rules and estimates costs across five infrastructure alternatives.",
  },
  {
    number: "03",
    title: "Compare and understand",
    description:
      "Save scenarios, compare alternatives and explore infrastructure behaviour through simulations.",
  },
];

const metrics = [
  { value: "05", label: "Infrastructure pricing models" },
  { value: "24 hrs", label: "Hourly traffic analysis" },
  { value: "03", label: "VM configurations" },
  { value: "70%", label: "Target VM utilization assumption" },
];

export default function Home() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#080e1b] text-white">
      {/* HERO */}
      <section className="relative border-b border-white/10">
        <div className="pointer-events-none absolute -top-40 right-0 h-96 w-96 rounded-full bg-blue-600/10 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 left-0 h-72 w-72 rounded-full bg-cyan-500/10 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-6 py-20 md:grid-cols-2 md:py-28">
          <div>
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/5 px-4 py-2 text-xs font-medium text-cyan-300">
              <span className="h-2 w-2 rounded-full bg-cyan-400" />
              CLOUD INFRASTRUCTURE DECISION SUPPORT
            </div>

            <h1 className="max-w-2xl text-4xl font-bold leading-tight tracking-tight md:text-6xl">
              Cloud decisions,
              <span className="block text-cyan-400">
                made simpler.
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-8 text-slate-300 md:text-lg">
              Choosing cloud infrastructure shouldn&apos;t require guesswork.
              CloudWise helps you evaluate service models, compare estimated
              costs, understand resource scaling and explore network architecture
              through one decision-support platform.
            </p>

            <div className="mt-9 flex flex-col gap-4 sm:flex-row">
              <Link
                href="/workload"
                className="inline-flex items-center justify-center gap-3 rounded-xl bg-cyan-400 px-7 py-4 font-semibold text-slate-950 transition hover:bg-cyan-300"
              >
                Analyse a workload
                <span aria-hidden="true">→</span>
              </Link>

              <Link
                href="/simulator"
                className="inline-flex items-center justify-center rounded-xl border border-white/15 px-7 py-4 font-semibold text-white transition hover:border-cyan-400 hover:text-cyan-300"
              >
                How decisions work
              </Link>
            </div>

            <p className="mt-5 text-xs text-slate-500">
              Transparent rules. Comparable estimates. Understandable results.
            </p>
          </div>

          {/* PLATFORM OVERVIEW */}
          <div className="relative">
            <div className="rounded-2xl border border-white/10 bg-[#111b2d]/90 p-6 shadow-2xl md:p-8">
              <div className="flex items-center justify-between border-b border-white/10 pb-5">
                <div>
                  <p className="text-sm font-semibold text-white">
                    CloudWise platform
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Infrastructure decision workflow
                  </p>
                </div>
                <div className="rounded-xl bg-cyan-400/10 p-3 text-2xl text-cyan-300">
                  ☁
                </div>
              </div>

              <div className="mt-6 space-y-3">
                {[
                  {
                    number: "01",
                    title: "Workload analysis",
                    description: "Application and resource requirements",
                    icon: "⌕",
                  },
                  {
                    number: "02",
                    title: "Cloud recommendations",
                    description: "IaaS, PaaS, SaaS and deployment models",
                    icon: "◇",
                  },
                  {
                    number: "03",
                    title: "Cost estimation",
                    description: "Five infrastructure alternatives",
                    icon: "₹",
                  },
                  {
                    number: "04",
                    title: "Simulation and monitoring",
                    description: "Scaling, networking and system status",
                    icon: "⌁",
                  },
                ].map((item, index) => (
                  <div
                    key={item.number}
                    className="flex items-center gap-4 rounded-xl border border-white/10 bg-[#080e1b] p-4"
                  >
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-cyan-400/10 text-lg text-cyan-300">
                      {item.icon}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-semibold">
                          {item.title}
                        </p>
                        <span className="text-[10px] text-slate-600">
                          {item.number}
                        </span>
                      </div>
                      <p className="mt-1 text-xs leading-5 text-slate-400">
                        {item.description}
                      </p>
                    </div>
                    {index === 3 && (
                      <span className="text-xs text-cyan-400">↗</span>
                    )}
                  </div>
                ))}
              </div>

              <div className="mt-5 rounded-xl border border-emerald-400/20 bg-emerald-400/5 p-4">
                <p className="text-sm font-medium text-emerald-300">
                  Built around explainable decisions
                </p>
                <p className="mt-1 text-xs leading-5 text-slate-400">
                  Recommendations and estimates are based on explicit
                  rules and configurable simulation assumptions.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* METRICS */}
      <section className="mx-auto max-w-7xl px-6 py-12">
        <div className="mb-6">
          <p className="text-xs font-semibold tracking-[0.2em] text-cyan-400">
            PLATFORM CAPABILITIES
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {metrics.map((metric) => (
            <div
              key={metric.label}
              className="rounded-xl border border-white/10 bg-[#111b2d] p-5 md:p-6"
            >
              <p className="text-2xl font-bold text-cyan-400 md:text-3xl">
                {metric.value}
              </p>
              <p className="mt-2 text-sm leading-6 text-slate-400">
                {metric.label}
              </p>
            </div>
          ))}
        </div>
        <p className="mt-4 text-xs text-slate-600">
          Values describe CloudWise simulation configurations and project
          assumptions, not live cloud provider benchmarks.
        </p>
      </section>

      {/* HOW IT WORKS */}
      <section className="mx-auto max-w-7xl px-6 py-16">
        <div className="mb-10 max-w-2xl">
          <p className="mb-3 text-xs font-semibold tracking-[0.2em] text-cyan-400">
            HOW IT WORKS
          </p>
          <h2 className="text-3xl font-bold md:text-4xl">
            From workload to informed decisions.
          </h2>
          <p className="mt-4 leading-7 text-slate-400">
            CloudWise organises the technical details into a workflow
            that makes cloud infrastructure choices easier to understand.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {steps.map((step) => (
            <div
              key={step.number}
              className="rounded-xl border border-white/10 bg-[#111b2d] p-7"
            >
              <p className="text-sm font-bold tracking-widest text-cyan-400">
                STEP {step.number}
              </p>
              <h3 className="mt-5 text-xl font-semibold">
                {step.title}
              </h3>
              <p className="mt-3 text-sm leading-7 text-slate-400">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* FEATURES */}
      <section className="mx-auto max-w-7xl px-6 py-16">
        <div className="mb-9 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-3 text-xs font-semibold tracking-[0.2em] text-cyan-400">
              EXPLORE CLOUDWISE
            </p>
            <h2 className="text-3xl font-bold md:text-4xl">
              One platform. Six capabilities.
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-7 text-slate-400">
              Explore the tools that help evaluate, compare and understand
              different aspects of cloud infrastructure.
            </p>
          </div>

          <span className="text-sm text-slate-500">
            6 platform modules
          </span>
        </div>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <article
              key={feature.number}
              className="group flex flex-col rounded-2xl border border-white/10 bg-[#111b2d] p-7 transition duration-200 hover:-translate-y-1 hover:border-cyan-400/50 hover:bg-[#142239]"
            >
              <div className="flex items-center justify-between">
                <span className="text-3xl text-cyan-400">
                  {feature.icon}
                </span>
                <span className="rounded-full border border-white/10 px-3 py-1 text-[10px] font-medium tracking-wider text-slate-400">
                  {feature.tag}
                </span>
              </div>

              <h3 className="mt-7 text-xl font-semibold">
                {feature.title}
              </h3>

              <p className="mt-3 flex-1 text-sm leading-7 text-slate-400">
                {feature.description}
              </p>

              <Link
                href={feature.href}
                className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-cyan-400 transition group-hover:gap-3"
              >
                {feature.action}
                <span aria-hidden="true">→</span>
              </Link>
            </article>
          ))}
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="mx-auto max-w-7xl px-6 pb-20 pt-8">
        <div className="relative overflow-hidden rounded-2xl border border-cyan-400/20 bg-gradient-to-r from-[#102238] to-[#111b2d] p-8 md:p-12">
          <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-cyan-400/10 blur-3xl" />

          <div className="relative max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.2em] text-cyan-400">
              START WITH YOUR WORKLOAD
            </p>

            <h2 className="mt-4 text-3xl font-bold md:text-4xl">
              Make your next cloud decision with clarity.
            </h2>

            <p className="mt-4 text-sm leading-7 text-slate-300">
              Describe your application, evaluate infrastructure
              alternatives and understand the trade-offs behind your
              cloud setup.
            </p>

            <Link
              href="/workload"
              className="mt-8 inline-flex items-center gap-3 rounded-xl bg-cyan-400 px-7 py-4 font-semibold text-slate-950 transition hover:bg-cyan-300"
            >
              Start workload analysis
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
