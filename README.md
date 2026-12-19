
# CloudWise

CloudWise is a cloud infrastructure decision-support platform for workload analysis, cost estimation, architecture comparison, and resource scaling simulation.

## Features

- **Service Model Advisor:** Recommends IaaS, PaaS, or SaaS based on workload requirements.
- **Deployment Advisor:** Recommends Public or Private Cloud based on data residency requirements.
- **Cost Calculator:** Compares On-demand IaaS, Reserved IaaS, PaaS, SaaS, and On-premise costs.
- **Scenario Management:** Saves workload scenarios in PostgreSQL and supports shareable scenario pages.
- **Scenario Comparison:** Compares two saved scenarios and their estimated costs.
- **Elasticity Simulator:** Models hourly resource scaling, capacity utilization, cost savings, and SLA breach hours.
- **Network Simulator:** Demonstrates conceptual public/private subnet architecture, routing, and firewall rules.
- **Monitoring Dashboard:** Displays database health, saved scenarios, and estimated costs.

## Technology Stack

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS 4
- Neon PostgreSQL
- Prisma ORM 7
- Vercel (planned deployment)

## Architecture

CloudWise uses a Next.js application with server-side API routes.

The frontend collects workload information and displays recommendations, cost comparisons, and simulations.

The backend processes workload estimates, applies recommendation and pricing rules, and stores scenarios in Neon PostgreSQL through Prisma.

### Main API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/health` | Application and database health |
| GET | `/api/health` | API database health |
| POST | `/api/estimate` | Calculate workload recommendations and costs |
| GET | `/api/scenarios` | Retrieve saved scenarios |
| POST | `/api/scenarios` | Save a scenario |
| GET | `/api/scenarios/[id]` | Retrieve a scenario by ID |

## Cost Model Assumptions

The current calculator uses illustrative monthly pricing assumptions:

- Small VM: ₹4/hour, capacity 100 requests/second
- Medium VM: ₹8/hour, capacity 200 requests/second
- Large VM: ₹16/hour, capacity 400 requests/second
- PaaS: ₹6/hour, capacity 150 requests/second
- Reserved IaaS discount: 40%
- SaaS: ₹150/user/month
- Storage: ₹2/GB/month
- Data transfer: ₹5/GB
- On-premise infrastructure: ₹240,000 amortized over 36 months, plus ₹3,000 monthly maintenance
- Target utilization: 70%

These are simulation assumptions, not live cloud-provider quotations.

## Elasticity Simulation

The elasticity simulator models:

- 24-hour traffic patterns
- VM capacity and utilization
- Scale-up delay
- Resource over-provisioning
- Static versus elastic infrastructure cost
- Estimated savings and SLA breach hours

## Network Simulation

The network module demonstrates a conceptual architecture involving:

- Public and private subnets
- CIDR validation
- Subnet overlap detection
- Internet gateway and load balancer concepts
- Firewall rule simulation

It does not provision actual cloud infrastructure.

## Installation and Setup

Requirements:
- Node.js 22
- npm
- Neon PostgreSQL database

Clone the repository and install dependencies:

```bash
npm install
```

Create a `.env.local` file using `.env.example` as a reference.

Configure:

```env
DATABASE_URL="your-neon-pooled-connection-string"
DIRECT_URL="your-neon-direct-connection-string"
```

Generate Prisma Client and synchronize the database schema:

```bash
npx prisma generate
npx prisma db push
```

Start the development server:

```bash
npm run dev
```

Open `http://localhost:3000`.

## Verification

Run the following checks:

```bash
npx tsc --noEmit
npm run lint
npm run build
npm audit
```

## Project Limitations

- Pricing values are illustrative assumptions.
- Simulators are conceptual and do not provision real cloud resources.
- Performance under 800 concurrent users requires separate load testing.
- Public deployment and evaluator-specific validation must be completed before submission.
## Zero-Cost Architecture

CloudWise is designed to use free-tier services for academic demonstration.

- **Frontend and API:** Next.js application, suitable for deployment on a free hosting tier.
- **Database:** Neon PostgreSQL free tier.
- **ORM:** Prisma.
- **Cloud infrastructure:** No paid cloud infrastructure is provisioned by the application.
- **Cost calculations:** Based on illustrative pricing assumptions defined in the application.

Actual free-tier limits, availability, and usage quotas depend on the providers' current policies.

## Scalability Considerations: 800 Concurrent Users

CloudWise is designed with a stateless application architecture.

- Application state is handled through requests rather than relying on persistent server memory.
- Scenario data is stored in PostgreSQL.
- Database connection pooling helps manage concurrent database connections.
- The application can be deployed with horizontally scalable application instances, subject to hosting-platform limits.
- Database indexes, query optimisation, caching, and rate limiting can help reduce bottlenecks.

Potential bottlenecks include database connection limits, concurrent writes, expensive calculations, and hosting resource limits.

The application has not been load-tested with 800 concurrent users. Supporting that target would require load testing and capacity planning before making a production-readiness claim.

## Important Links

- GitHub Repository: To be added.
- Live Application: To be added after deployment.
- Database Provider: [Neon](https://neon.tech/)
- Hosting Provider: [Vercel](https://vercel.com/)

## Configuration Parameters

| Parameter | Description |
|---|---|
| `DATABASE_URL` | Pooled Neon PostgreSQL connection string |
| `DIRECT_URL` | Direct Neon PostgreSQL connection string |
| Storage | Workload storage in GB |
| Data Transfer | Outbound data transfer in GB |
| Users | Number of application users |
| Traffic | 24 hourly traffic values in requests per second |
| OS Control | Whether operating-system-level control is required |
| Campus Data | Whether data must remain on campus |

## Declaration

CloudWise is an academic cloud-computing decision-support project. Its recommendations, cost calculations, and infrastructure simulations are intended for educational demonstration.
