
"use client";

import { useMemo, useState } from "react";

type Subnet = {
  network: number;
  broadcast: number;
  prefix: number;
  firstHost: number;
  lastHost: number;
};

function ipToNumber(ip: string): number | null {
  const parts = ip.split(".");

  if (parts.length !== 4) return null;

  const octets = parts.map(Number);

  if (
    octets.some(
      (part, index) =>
        !Number.isInteger(part) ||
        part < 0 ||
        part > 255 ||
        parts[index].trim() === ""
    )
  ) {
    return null;
  }

  return (
    (((octets[0] << 24) >>> 0) +
      (octets[1] << 16) +
      (octets[2] << 8) +
      octets[3]) >>>
    0
  );
}

function numberToIp(value: number): string {
  return [
    (value >>> 24) & 255,
    (value >>> 16) & 255,
    (value >>> 8) & 255,
    value & 255,
  ].join(".");
}

function parseCidr(value: string): Subnet | null {
  const parts = value.trim().split("/");

  if (parts.length !== 2) return null;

  const ip = ipToNumber(parts[0]);
  const prefix = Number(parts[1]);

  if (
    ip === null ||
    !Number.isInteger(prefix) ||
    prefix < 16 ||
    prefix > 28
  ) {
    return null;
  }

  const mask = (0xffffffff << (32 - prefix)) >>> 0;
  const network = (ip & mask) >>> 0;
  const broadcast = (network | (~mask >>> 0)) >>> 0;

  return {
    network,
    broadcast,
    prefix,
    firstHost: network + 1,
    lastHost: broadcast - 1,
  };
}

export default function NetworkPage() {
  const [publicCidr, setPublicCidr] = useState("10.0.1.0/24");
  const [privateCidr, setPrivateCidr] = useState("10.0.2.0/24");
  const [allowHttps, setAllowHttps] = useState(true);
  const [allowSsh, setAllowSsh] = useState(false);
  const [allowDatabase, setAllowDatabase] = useState(true);

  const network = useMemo(() => {
    const publicSubnet = parseCidr(publicCidr);
    const privateSubnet = parseCidr(privateCidr);

    const valid = Boolean(publicSubnet && privateSubnet);

    const overlap =
      valid &&
      publicSubnet!.network <= privateSubnet!.broadcast &&
      privateSubnet!.network <= publicSubnet!.broadcast;

    return {
      publicSubnet,
      privateSubnet,
      valid,
      overlap,
      ready: valid && !overlap,
    };
  }, [publicCidr, privateCidr]);

  const publicIp = network.publicSubnet
    ? numberToIp(network.publicSubnet.network + 10)
    : "Invalid";

  const appIp = network.privateSubnet
    ? numberToIp(network.privateSubnet.network + 10)
    : "Invalid";

  const databaseIp = network.privateSubnet
    ? numberToIp(network.privateSubnet.network + 20)
    : "Invalid";

  const trafficChecks = [
    {
      name: "HTTPS from internet to load balancer",
      allowed: network.ready && allowHttps,
      detail: "Inbound TCP port 443",
    },
    {
      name: "SSH from internet to servers",
      allowed: network.ready && allowSsh,
      detail: "Inbound TCP port 22",
    },
    {
      name: "Load balancer to application server",
      allowed: network.ready,
      detail: "Private application route",
    },
    {
      name: "Application server to database",
      allowed: network.ready && allowDatabase,
      detail: "Private database connection",
    },
  ];

  const successfulChecks = trafficChecks.filter(
    (item) => item.allowed
  ).length;

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-12 text-white">
      <div className="mx-auto max-w-6xl">
        <header className="mb-10">
          <p className="mb-2 text-sm font-semibold tracking-widest text-blue-400">
            CLOUDWISE / NETWORK MANAGEMENT
          </p>
          <h1 className="text-3xl font-bold">
            Network Architecture Simulator
          </h1>
          <p className="mt-3 max-w-3xl text-slate-400">
            Design a basic cloud network using public and private
            subnets. Configure firewall rules and inspect traffic flow,
            routing and IP allocation.
          </p>
        </header>

        <section className="mb-8 rounded-xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="mb-5 text-xl font-semibold">
            1. Configure subnets
          </h2>

          <div className="grid gap-5 md:grid-cols-2">
            <label>
              <span className="mb-2 block text-sm text-slate-400">
                Public subnet CIDR
              </span>
              <input
                value={publicCidr}
                onChange={(event) => setPublicCidr(event.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 p-3 outline-none focus:border-blue-500"
                placeholder="10.0.1.0/24"
              />
              <span className="mt-2 block text-xs text-slate-500">
                Hosts the internet-facing load balancer.
              </span>
            </label>

            <label>
              <span className="mb-2 block text-sm text-slate-400">
                Private subnet CIDR
              </span>
              <input
                value={privateCidr}
                onChange={(event) => setPrivateCidr(event.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 p-3 outline-none focus:border-blue-500"
                placeholder="10.0.2.0/24"
              />
              <span className="mt-2 block text-xs text-slate-500">
                Hosts application servers and the database.
              </span>
            </label>
          </div>

          <div className="mt-5 rounded-lg border border-slate-800 p-4 text-sm">
            {!network.valid && (
              <p className="text-red-400">
                Invalid CIDR. Use a valid IPv4 network with a prefix
                between /16 and /28.
              </p>
            )}

            {network.valid && network.overlap && (
              <p className="text-red-400">
                The public and private subnets overlap. Use separate
                network ranges.
              </p>
            )}

            {network.ready && (
              <p className="text-green-400">
                Subnet configuration valid. No IP range overlap detected.
              </p>
            )}
          </div>
        </section>

        <section className="mb-8 rounded-xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="mb-6 text-xl font-semibold">
            2. Cloud network architecture
          </h2>

          <div className="flex flex-col items-center gap-3">
            <div className="w-full max-w-xs rounded-xl border border-blue-500/50 bg-blue-950 p-4 text-center">
              <p className="font-semibold">Internet users</p>
              <p className="mt-1 text-xs text-blue-200">
                External client requests
              </p>
            </div>

            <span className="text-xl text-slate-500">↓</span>

            <div className="w-full max-w-xs rounded-xl border border-blue-500/50 bg-blue-950 p-4 text-center">
              <p className="font-semibold">DNS resolution</p>
              <p className="mt-1 text-xs text-blue-200">
                cloudwise.example.com
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Resolves to the load balancer IP
              </p>
            </div>

            <span className="text-xl text-slate-500">↓</span>

            <div className="w-full rounded-xl border border-green-700 bg-green-950/40 p-5">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-semibold text-green-300">
                  Public subnet
                </h3>
                <span className="text-xs text-slate-400">
                  {publicCidr}
                </span>
              </div>

              <div className="rounded-lg border border-green-700 bg-slate-900 p-4 text-center">
                <p className="font-semibold">Internet Gateway</p>
                <p className="mt-1 text-xs text-slate-400">
                  Connects the public subnet to the internet
                </p>
              </div>

              <div className="py-2 text-center text-xl text-slate-500">
                ↓
              </div>

              <div className="rounded-lg border border-green-700 bg-slate-900 p-4 text-center">
                <p className="font-semibold">Load Balancer</p>
                <p className="mt-1 text-xs text-slate-400">
                  IP: {network.ready ? publicIp : "Unavailable"}
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Distributes incoming HTTPS requests
                </p>
              </div>
            </div>

            <span className="text-xl text-slate-500">↓</span>

            <div className="w-full rounded-xl border border-purple-700 bg-purple-950/30 p-5">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-semibold text-purple-300">
                  Private subnet
                </h3>
                <span className="text-xs text-slate-400">
                  {privateCidr}
                </span>
              </div>

              <div className="rounded-lg border border-purple-700 bg-slate-900 p-4 text-center">
                <p className="font-semibold">Application Server</p>
                <p className="mt-1 text-xs text-slate-400">
                  Private IP: {network.ready ? appIp : "Unavailable"}
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Processes application requests
                </p>
              </div>

              <div className="py-2 text-center text-xl text-slate-500">
                ↓
              </div>

              <div className="rounded-lg border border-purple-700 bg-slate-900 p-4 text-center">
                <p className="font-semibold">Database Server</p>
                <p className="mt-1 text-xs text-slate-400">
                  Private IP: {network.ready ? databaseIp : "Unavailable"}
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Stores application data
                </p>
              </div>
            </div>
          </div>

          <p className="mt-5 text-xs text-slate-500">
            Conceptual architecture: actual cloud gateways, routing
            tables and security groups are not provisioned by this simulator.
          </p>
        </section>

        <section className="mb-8 rounded-xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="mb-5 text-xl font-semibold">
            3. Firewall and security rules
          </h2>

          <div className="space-y-4">
            <label className="flex items-center justify-between gap-4 rounded-lg border border-slate-800 p-4">
              <div>
                <p className="font-medium">Allow HTTPS traffic</p>
                <p className="text-xs text-slate-400">
                  Internet to load balancer, TCP port 443
                </p>
              </div>
              <input
                type="checkbox"
                checked={allowHttps}
                onChange={(event) => setAllowHttps(event.target.checked)}
                className="h-5 w-5 accent-blue-500"
              />
            </label>

            <label className="flex items-center justify-between gap-4 rounded-lg border border-slate-800 p-4">
              <div>
                <p className="font-medium">Allow public SSH access</p>
                <p className="text-xs text-slate-400">
                  Internet to servers, TCP port 22
                </p>
              </div>
              <input
                type="checkbox"
                checked={allowSsh}
                onChange={(event) => setAllowSsh(event.target.checked)}
                className="h-5 w-5 accent-blue-500"
              />
            </label>

            <label className="flex items-center justify-between gap-4 rounded-lg border border-slate-800 p-4">
              <div>
                <p className="font-medium">Allow database connections</p>
                <p className="text-xs text-slate-400">
                  Application server to database, private network
                </p>
              </div>
              <input
                type="checkbox"
                checked={allowDatabase}
                onChange={(event) => setAllowDatabase(event.target.checked)}
                className="h-5 w-5 accent-blue-500"
              />
            </label>
          </div>
        </section>

        <section className="mb-8 rounded-xl border border-slate-800 bg-slate-900 p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-semibold">
              4. Network traffic checks
            </h2>
            <span className="rounded-full bg-slate-800 px-3 py-1 text-sm">
              {successfulChecks} / {trafficChecks.length} allowed
            </span>
          </div>

          <div className="space-y-3">
            {trafficChecks.map((check) => (
              <div
                key={check.name}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-800 p-4"
              >
                <div>
                  <p className="font-medium">{check.name}</p>
                  <p className="mt-1 text-xs text-slate-400">
                    {check.detail}
                  </p>
                </div>

                <span
                  className={
                    check.allowed
                      ? "text-sm font-semibold text-green-400"
                      : "text-sm font-semibold text-red-400"
                  }
                >
                  {check.allowed ? "ALLOWED" : "BLOCKED"}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="mb-4 text-xl font-semibold">
            5. Network design principles
          </h2>

          <ul className="list-disc space-y-2 pl-5 text-sm text-slate-400">
            <li>
              Public subnets contain resources that need direct internet
              connectivity, such as internet-facing load balancers.
            </li>
            <li>
              Private subnets keep application servers and databases
              away from direct inbound internet access.
            </li>
            <li>
              Route tables determine where network packets are forwarded.
            </li>
            <li>
              Firewall rules control which traffic is permitted.
            </li>
            <li>
              DNS translates domain names into IP addresses.
            </li>
            <li>
              A load balancer distributes requests across application
              servers to improve availability and scalability.
            </li>
          </ul>
        </section>
      </div>
    </main>
  );
}
