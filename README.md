# CloudWise – Cloud Service Model and Cost Advisor

[Live Website](https://cloudwise-shreya.onrender.com/) | [Health Endpoint](https://cloudwise-shreya.onrender.com/health) | [Architecture Diagram](architecture.png) | [Demo Video](https://drive.google.com/file/d/1mXNOSBKvU5peyIwo9Mt_qeYoeSX0a87C/view?usp=sharing)

## 1. Project Overview

CloudWise recommends cloud service models, compares hosting costs and simulates resource scaling based on traffic.

| Details | Information |
|---|---|
| Name | Shreya Sawan |
| University Roll Number | 2500321540177 |
| Branch | CSE-DS-A |
| College | ABES Engineering College, Ghaziabad |
| Subject | Fundamental Cloud Computing |
| Subject Code | 25VA302 |
| Problem Statement | 2 – CloudWise |
| Academic Session | 2026–27 |
| Participation | Individual |

### About the Project

Choosing a suitable cloud service can be challenging for startups and small organisations because every application has different infrastructure requirements, traffic patterns and budgets.

CloudWise helps users make informed decisions by analysing their workload and comparing different cloud hosting options.

Users can enter their application requirements, estimate monthly expenses, understand resource utilisation and identify potential cost savings before choosing a cloud infrastructure.

The application also demonstrates how cloud elasticity, resource allocation and pay-as-you-go pricing influence the overall cost of running an application.

### Objectives

- Simplify the selection of cloud service and deployment models.
- Compare the monthly cost of different hosting options.
- Demonstrate the working of cloud elasticity and auto-scaling.
- Identify unnecessary resource allocation and infrastructure expenditure.
- Help users understand the financial difference between cloud and on-premise infrastructure.

### Key Features

- Cloud service model recommendation (IaaS, PaaS and SaaS).
- Public and Private Cloud recommendations.
- Monthly cost comparison across five hosting options.
- Interactive 24-hour traffic simulation.
- Simulated automatic scaling and resource utilisation analysis.
- SLA breach detection.
- Custom hourly traffic patterns.
- Cloud-based scenario storage.
- Shareable scenario links.
- Side-by-side scenario comparison.
- Detailed recommendation rules.
- REST API integration.

### Additional Features

- Dark and light mode.
- PDF report export through browser printing.
- Break-even analysis over 36 months.
- Interactive cost comparison charts.
- Input validation and error handling.
- Responsive user interface.
- Copper-brown colour theme.
- Predefined workload templates.
- Scenario reset functionality.

---

## 2. System Parameters

All pricing and calculation parameters are maintained in [config.js](config.js).

The application follows the fictional ABES Cloud rate card provided in the problem statement.

### Cloud Pricing

| Service | Specifications | Price | Capacity |
|---|---|---|---|
| IaaS Small | 2 vCPU, 4 GB RAM | ₹4/hour | 100 req/s |
| IaaS Medium | 4 vCPU, 8 GB RAM | ₹8/hour | 200 req/s |
| IaaS Large | 8 vCPU, 16 GB RAM | ₹16/hour | 400 req/s |
| Reserved IaaS | Any VM size | 40% discount | Same as selected VM |
| PaaS | Application instance | ₹6/hour | 150 req/s |
| SaaS | Subscription | ₹150/user/month | Not modelled |
| On-premise | Large VM equivalent | ₹2,40,000 upfront | 400 req/s |

### Additional Parameters

| Parameter | Value |
|---|---|
| Target utilisation | 70% |
| Minimum instances | 1 |
| Scale-up delay | 1 hour |
| Monthly duration | 30 days |
| Monthly billing hours | 720 hours |
| Storage cost | ₹2/GB/month |
| Data transfer cost | ₹5/GB |
| Server lifetime | 36 months |
| Monthly server maintenance | ₹3,000 per server |

### Calculation Logic

The calculation and recommendation logic is implemented in [estimate.js](estimate.js).

#### Instances Required

```text
Required Instances =
max(1, ceil(Requests per second / (Instance Capacity × 0.70)))
```

The application maintains a minimum of one active instance, even when incoming traffic is zero.

#### Monthly Storage Cost

```text
Storage Cost = Storage in GB × 2
```

#### Monthly Data Transfer Cost

```text
Transfer Cost = Outgoing Data in GB × 5
```

#### On-demand IaaS Cost

```text
Monthly Compute Cost =
Total Daily Active Instance Hours × Hourly Rate × 30
```

#### Reserved IaaS Cost

```text
Reserved Compute Cost =
Peak Instances × Hourly Rate × 720 × 0.60
```

Reserved instances receive a 40% discount and are billed for the entire month.

#### PaaS Cost

```text
PaaS Compute Cost =
Daily Active Instance Hours × 6 × 30
```

#### SaaS Cost

```text
SaaS Subscription Cost = Number of Users × 150
```

#### On-premise Cost

```text
Monthly Server Cost =
Number of Servers × ((240000 / 36) + 3000)
```

#### Total Monthly Cost

```text
Total Cost = Compute Cost + Storage Cost + Transfer Cost
```

#### Over-provisioning Waste

```text
Unused Capacity (%) =
((Fixed Instance Hours - Required Instance Hours)
 / Fixed Instance Hours) × 100
```

#### Auto-scaling Savings

```text
Monthly Savings =
Fixed Provisioning Cost - Auto-scaling Cost
```

### Recommendation Rules

| User Requirement | Recommendation |
|---|---|
| Operating system control required | IaaS |
| Custom application without OS management | PaaS |
| Ready-made application required without OS control | SaaS |
| Data must remain on campus | Private Cloud |
| No campus data restriction | Public Cloud |

Operating system control receives priority when multiple requirements are selected.

The recommendation considers application requirements alongside pricing. The cheapest service may not always satisfy the user's requirements.

All recommendation rules are explained within the **How We Decide** section of the application.

### Workload Templates

The application provides three predefined traffic patterns.

| Template | Description |
|---|---|
| College ERP | Higher traffic during academic and working hours |
| Food Delivery | Increased demand during lunch and dinner hours |
| Steady Load | Constant traffic throughout the day |

Users can also modify individual hourly traffic values to create custom workload scenarios.

### Example Workload

The default College ERP scenario uses the following inputs.

| Parameter | Value |
|---|---|
| Users | 500 |
| Storage | 100 GB |
| Data transfer | 50 GB |
| VM size | Small |
| Peak traffic | 345 requests/sec |
| OS-level control | No |
| Campus data restriction | No |

### Calculated Monthly Costs

| Hosting Option | Compute | Storage | Transfer | Total |
|---|---:|---:|---:|---:|
| On-demand IaaS | ₹5,760 | ₹200 | ₹250 | ₹6,210 |
| Reserved IaaS | ₹8,640 | ₹200 | ₹250 | ₹9,090 |
| PaaS | ₹6,480 | ₹200 | ₹250 | ₹6,930 |
| SaaS | ₹75,000 | ₹200 | ₹250 | ₹75,450 |
| On-premise | ₹19,333.33 | ₹200 | ₹250 | ₹19,783.33 |

Recommended service model: **PaaS**

Recommended deployment model: **Public Cloud**

PaaS is recommended because the application requires a custom deployment without direct operating system management.

### Elasticity Simulation

The application analyses traffic over 24 hours and calculates the number of instances required at each hour.

The simulation begins with the required capacity at midnight. New instances become available after a one-hour scale-up delay. Resources are released immediately when demand decreases.

The simulation graph represents three different values.

- **Needed Instances:** Number of instances required according to incoming traffic.
- **Active Instances:** Number of instances currently available to handle traffic in the simulation.
- **Fixed Peak:** Maximum number of instances maintained throughout the day under fixed provisioning.

An SLA breach occurs when incoming traffic exceeds the total processing capacity of active instances.

For the College ERP workload:

| Metric | Result |
|---|---:|
| Peak instances required | 5 |
| Unused fixed capacity | 55% |
| Fixed provisioning compute cost | ₹14,400 |
| Auto-scaling compute cost | ₹5,760 |
| Monthly savings | ₹8,640 |
| SLA breach hours | 2 |
| Breach timings | 08:00 and 09:00 |

The calculated savings include periods during which demand exceeds available capacity.

### Break-even Analysis

The break-even analysis compares the cumulative cost of cloud infrastructure and physical server ownership over 36 months.

It considers the initial investment required for purchasing physical servers, monthly maintenance expenses and recurring cloud infrastructure costs.

For the College ERP workload:

| Infrastructure | Total Cost over 36 Months |
|---|---:|
| On-demand Cloud | ₹2,23,560 |
| On-premise Infrastructure | ₹7,12,200 |
| Estimated Savings | ₹4,88,640 |

For this particular workload, cloud infrastructure remains more economical throughout the 36-month period.

---

## 3. Technical Architecture

### Architecture Diagram

![CloudWise Cloud Architecture](architecture.png)

### Architecture Overview

CloudWise follows a three-layer architecture consisting of a presentation layer, application layer and database layer.

The frontend and backend are deployed together on Render. MongoDB Atlas provides persistent cloud storage for saved scenarios.

The application uses HTTPS for communication between the browser and backend. The MongoDB Node.js driver establishes a secure TLS connection with MongoDB Atlas.

GitHub is used for version control and deployment integration with Render.

### Technology Stack

| Layer | Technology | Purpose |
|---|---|---|
| Frontend | React.js | Interactive user interface |
| Build Tool | Vite | Frontend development and production build |
| Styling | CSS | Responsive design and theme management |
| Backend | Node.js | Server-side execution |
| Framework | Express.js | REST API development |
| Database | MongoDB Atlas | Persistent cloud storage |
| Visualisation | Chart.js | Traffic and cost analysis |
| Deployment | Render | Frontend and backend hosting |
| Version Control | GitHub | Source code management |

### Cloud Services Used

| Service | Cloud Model | Reason for Selection |
|---|---|---|
| CloudWise | SaaS | Users access the application through a browser without installing software. |
| Render | PaaS | Provides a managed environment for deploying and running the application. |
| MongoDB Atlas | DBaaS | Provides managed cloud database storage and remote data access. |

### Presentation Layer

The presentation layer is developed using React.js and CSS.

It allows users to:

- Enter workload requirements.
- Select traffic patterns.
- Modify hourly traffic values.
- View service recommendations.
- Compare infrastructure costs.
- Analyse interactive graphs.
- Save and compare scenarios.
- Export estimation reports.

### Application Layer

The application layer uses Node.js and Express.js.

It handles:

- REST API requests.
- Input validation.
- Workload estimation.
- Service model recommendations.
- Database communication.
- Scenario storage and retrieval.
- Deployment verification through the `/health` endpoint.

The frontend and backend share the same calculation logic through `estimate.js`, ensuring consistent estimation results.

### Database Layer

MongoDB Atlas is used to store workload scenarios in the cloud.

The database remains independent of the application server, allowing saved data to persist across server restarts and redeployments.

### Working of the Application

1. The user enters workload details through the React interface.
2. The application validates the input values.
3. The calculation engine estimates monthly cloud expenses.
4. The recommendation engine selects a suitable service and deployment model.
5. Chart.js displays traffic, scaling behaviour and cost comparisons.
6. Saved scenarios are sent to the Express backend through REST APIs.
7. MongoDB Atlas stores the scenario with a unique identifier.
8. The identifier is used to generate a shareable URL.
9. Saved scenarios can be retrieved and compared later.

### Database Design

- **Database:** cloudwise
- **Collection:** scenarios
- **Database Provider:** MongoDB Atlas
- **Database Type:** NoSQL Document Database

Each saved scenario contains a unique identifier and workload details.

Example document structure:

```json
{
  "_id": "unique-scenario-id",
  "input": {
    "name": "College ERP",
    "users": 500,
    "storage": 100,
    "out": 50,
    "size": "Small",
    "os": false,
    "campus": false,
    "standard": false,
    "traffic": [
      12, 9, 6, 5, 7, 10,
      25, 65, 175, 310, 345, 240,
      165, 210, 290, 215, 170, 130,
      85, 95, 75, 58, 40, 18
    ]
  }
}
```

The deployed application stores scenario data in MongoDB Atlas. The browser maintains a list of previously saved links for convenient access.

Anyone with a valid scenario link can view the corresponding workload. Sample data should be used when creating shareable scenarios.

### Project Structure

| File | Description |
|---|---|
| main.jsx | React components and user interface |
| style.css | Styling, responsiveness and theme management |
| server.js | Express server, database connectivity and API routes |
| config.js | Cloud pricing and system parameters |
| estimate.js | Cost calculation and recommendation logic |
| estimate.test.js | Automated test cases |
| index.html | Application entry page |
| package.json | Dependencies and project scripts |
| package-lock.json | Dependency version management |
| .env.example | Environment variable template |
| .gitignore | Excludes sensitive and unnecessary files |
| architecture.png | Cloud architecture diagram |
| architecture.dot | Architecture diagram source |
| README.md | Project documentation |

### Cloud Computing Concepts Demonstrated

- On-demand self-service.
- Resource pooling through managed cloud infrastructure.
- Rapid elasticity simulation.
- Measured service.
- Pay-as-you-go pricing.
- Cloud economics.
- Virtual machine capacity planning.
- Service and deployment models.
- Stateless backend architecture.
- RESTful web services.
- Cloud database management.
- Simulated resource utilisation monitoring.

### Security Measures

- Database credentials are stored using environment variables.
- Sensitive files are excluded through `.gitignore`.
- MongoDB Atlas network access is configured through an IP access list.
- User inputs are validated before processing.
- Unique identifiers are generated for saved scenarios.
- Database connection errors are handled without directly exposing credentials.
- HTTPS is used for communication with the deployed application.

---

## 4. Proof of Zero Cost

CloudWise was developed and deployed using free-tier cloud platforms.

| Cloud Platform | Service Used | Plan | Cost |
|---|---|---|---:|
| Render | Frontend and Backend Hosting | Free | ₹0 |
| MongoDB Atlas | Cloud Database | Free M0 | ₹0 |
| GitHub | Source Code Management | Free | ₹0 |

**Total Development and Deployment Cost: ₹0**

### Zero-Cost Declaration

I confirm that no credit or debit card details were entered during the development and deployment of this project.

No paid cloud subscriptions, premium cloud services or pay-as-you-go cloud plans were activated.

All infrastructure costs displayed within CloudWise are simulated using the fictional ABES Cloud rate card provided in the problem statement.

No actual virtual machines were purchased or provisioned.

The application uses free-tier cloud services for hosting, database management and source code storage.

**Total project development and deployment expenditure: ₹0**

---

## 5. Scaling to 800 Users

If 800 students access CloudWise simultaneously, the application may experience increased network traffic, API requests and database operations.

### Potential Bottlenecks

| Component | Possible Issue |
|---|---|
| Frontend delivery | Increased bandwidth consumption |
| Backend | High CPU usage and request delays |
| Database | Connection pool exhaustion |
| Network | Increased response time |
| Free-tier hosting | Limited computing resources |

The first likely bottleneck during simultaneous page loads would be the web service delivering frontend assets.

During simultaneous scenario saves, database connections and backend request handling could become bottlenecks.

### Proposed Scaling Strategies

#### 1. Horizontal Scaling

Multiple backend instances could be deployed to distribute incoming requests and improve application availability.

#### 2. Load Balancing

A load balancer could distribute requests among available server instances and prevent individual servers from becoming overloaded.

#### 3. Auto Scaling

Additional server instances could be provisioned when resource utilisation or request volume increases. Unnecessary instances could be removed during periods of low demand.

#### 4. Database Connection Pooling

The application reuses a MongoDB client to avoid creating a new database connection for every request.

Connection pooling reduces the overhead associated with repeatedly establishing database connections.

#### 5. Caching

Static frontend resources could be cached using a Content Delivery Network (CDN) to reduce repeated requests to the backend and improve loading speed.

#### 6. Stateless Architecture

The deployed backend stores persistent scenario data in MongoDB Atlas. Multiple backend instances could therefore access the same stored data.

This makes horizontal scaling easier because individual application servers do not need to maintain permanent user session data.

#### 7. Client-Side Computation

Live cost calculations and chart rendering are performed in the user's browser, reducing unnecessary backend requests.

The backend is contacted when users save or retrieve scenarios or directly access the estimation API.

#### 8. Monitoring

CPU utilisation, memory consumption, response time and database connections could be monitored to identify performance issues and make scaling decisions.

### Expected Benefits

- Improved application availability.
- Reduced response time.
- Efficient resource utilisation.
- Better handling of simultaneous requests.
- Improved fault tolerance.

These strategies describe how the application could be scaled beyond its current free-tier deployment. An 800-user load test has not been performed. Additional infrastructure may require paid cloud services, which are not currently activated.

---

## 6. Setup and API Documentation

### Prerequisites

- Node.js 24 or compatible newer version
- npm
- Git
- MongoDB Atlas account for cloud storage

### Step 1: Clone the Repository

```bash
git clone https://github.com/shreya90666/CloudWise.git
```

### Step 2: Navigate to the Project

```bash
cd CloudWise
```

### Step 3: Install Dependencies

```bash
npm ci
```

### Step 4: Configure Environment Variables

Create a `.env` file in the root directory using `.env.example` as a reference.

```env
MONGO_URI=your_mongodb_connection_string
PORT=5055
COMMIT_SHA=
```

| Variable | Description |
|---|---|
| MONGO_URI | MongoDB Atlas connection string |
| PORT | Application server port |
| COMMIT_SHA | Optional commit identifier |
| RENDER_GIT_COMMIT | Commit identifier automatically supplied by Render |

For MongoDB Atlas connectivity:

1. Create a free MongoDB Atlas cluster.
2. Create a database named `cloudwise`.
3. Create a collection named `scenarios`.
4. Configure a database user with the required permissions.
5. Configure the IP access list.
6. Add the connection string to the `.env` file.

Database credentials are stored in environment variables and excluded from the GitHub repository using `.gitignore`.

Local development supports SQLite when the MongoDB connection string is absent. The deployed application requires MongoDB Atlas.

### Step 5: Run the Application

```bash
npm run dev
```

Open the application at:

http://localhost:5055

### Step 6: Run Automated Tests

```bash
npm test
```

The automated tests cover:

- Minimum instance requirements.
- Target utilisation calculations.
- Scale-up delay.
- Invalid input handling.
- Recommendation priority.

### Production Deployment

| Configuration | Value |
|---|---|
| Hosting | Render |
| Runtime | Node.js |
| Build Command | `npm ci && npm run build` |
| Start Command | `npm start` |
| Branch | main |
| Database | MongoDB Atlas |

### Deployment Process

1. Source code is maintained in a public GitHub repository.
2. The GitHub repository is connected to Render.
3. Render installs the required dependencies.
4. Vite generates the production frontend build.
5. Express serves the frontend and REST API.
6. Environment variables provide the MongoDB connection details.
7. MongoDB Atlas stores the saved workload scenarios.
8. The deployed application is accessible through a public HTTPS URL.

### REST API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Returns application and deployment details |
| POST | `/api/estimate` | Calculates cloud costs and recommendations |
| POST | `/api/scenarios` | Saves a workload scenario |
| GET | `/api/scenarios/:id` | Retrieves a saved scenario |
| GET | `/scenario/:id` | Opens a shareable scenario page |

### Health Endpoint

```http
GET /health
```

Live endpoint:

https://cloudwise-shreya.onrender.com/health

Example response:

```json
{
  "roll_no": "2500321540177",
  "problem": 2,
  "commit": "2c6f4d1",
  "database": "MongoDB"
}
```

The commit identifier shown above is an example. The actual commit identifier updates automatically with each successful GitHub-connected deployment.

The health endpoint provides the complete university roll number, problem statement number, deployment commit identifier and database information for evaluation.

### Estimate API

```http
POST /api/estimate
```

Live endpoint:

```text
https://cloudwise-shreya.onrender.com/api/estimate
```

Request body:

```json
{
  "name": "College ERP",
  "users": 500,
  "storage": 100,
  "out": 50,
  "size": "Small",
  "os": false,
  "campus": false,
  "standard": false,
  "traffic": [
    12, 9, 6, 5, 7, 10,
    25, 65, 175, 310, 345, 240,
    165, 210, 290, 215, 170, 130,
    85, 95, 75, 58, 40, 18
  ]
}
```

The API returns:

- Recommended service model.
- Recommended deployment model.
- Explanation of the recommendation.
- Compute, storage and data transfer costs.
- Monthly cost comparison.
- Hourly instance requirements.
- Resource wastage percentage.
- Estimated savings.
- SLA breach hours.

### Save Scenario API

```http
POST /api/scenarios
```

Accepts the same request body as the estimate API.

Example response:

```json
{
  "id": "unique-scenario-id",
  "url": "/scenario/unique-scenario-id"
}
```

### Retrieve Scenario API

```http
GET /api/scenarios/:id
```

Returns the saved workload and recalculated estimation results.

### HTTP Status Codes

| Status Code | Meaning |
|---|---|
| 200 | Request successful |
| 201 | Scenario created successfully |
| 400 | Invalid input |
| 404 | Scenario not found |
| 500 | Internal server error |

### Input Validation

The application handles invalid inputs such as:

- Negative storage values.
- Negative data transfer values.
- Invalid user counts.
- Empty scenario names.
- Negative traffic values.
- Incorrect traffic array lengths.
- Invalid virtual machine sizes.

### Testing

The following scenarios were used to verify the application functionality.

| Test Case | Expected Result |
|---|---|
| OS-level control enabled | IaaS recommendation |
| Campus-only data enabled | Private Cloud recommendation |
| Ready-made application selected without OS control | SaaS recommendation |
| 100 GB storage | ₹200 monthly storage cost |
| 50 GB outgoing data | ₹250 monthly transfer cost |
| 500 SaaS users | ₹75,000 subscription cost |
| College ERP traffic with Small VM | 5 peak instances |
| Zero incoming traffic | Minimum one instance |
| Invalid user count | Validation error |
| Save scenario | Unique scenario identifier |
| Retrieve scenario | Previously saved workload |
| Compare scenarios | Side-by-side comparison |

---

## 7. Important Links

| Resource | Link |
|---|---|
| Live Application | [Open CloudWise](https://cloudwise-shreya.onrender.com/) |
| Health Endpoint | [Check Server Health](https://cloudwise-shreya.onrender.com/health) |
| GitHub Repository | [CloudWise Repository](https://github.com/shreya90666/CloudWise) |
| Architecture Diagram | [View Architecture](architecture.png) |
| Demo Video | [Watch Demo – 2 min 56 sec](https://drive.google.com/file/d/1mXNOSBKvU5peyIwo9Mt_qeYoeSX0a87C/view?usp=sharing) |

### Demo Video

The demonstration video covers:

- Project introduction and objectives.
- Workload configuration.
- Cloud service and deployment recommendations.
- Monthly infrastructure cost comparison.
- Elasticity simulation and SLA breach detection.
- Scenario saving and comparison.
- Break-even analysis.
- PDF report generation.
- Technical architecture and cloud deployment.
- Zero-cost deployment.
- Health endpoint verification.

**Video duration:** 2 minutes 56 seconds.

[Watch or Download the CloudWise Demo Video](https://drive.google.com/file/d/1mXNOSBKvU5peyIwo9Mt_qeYoeSX0a87C/view?usp=sharing)

### Test Login Credentials

No login credentials are required. The application is publicly accessible for evaluation.

Users can directly access the estimator, enter workload details, save scenarios and compare results.

### Hosting Note

The application is deployed using Render's free hosting service. The server may take some time to respond after a period of inactivity.

Please allow the server to start before evaluating the application.

---

## 8. Declaration

CloudWise is my individual project for the Fundamental Cloud Computing Hackathon 2026, conducted by ABES Engineering College.

### AI Tools Used

**ChatGPT (6.3 Astra Medium)** was used for assistance with:

- Understanding the problem statement.
- Application design and development.
- Code generation and debugging.
- Cloud cost calculation logic.
- Database connectivity.
- Deployment guidance and troubleshooting.
- Testing and documentation.
- Demo video editing and narration-to-screen synchronization.

I configured MongoDB Atlas, managed the GitHub repository, deployed the application on Render and tested the application using different workload scenarios.

The narration and original screen recordings used in the demonstration video were recorded by me.

The project helped me gain practical experience in cloud deployment, database management, REST APIs, resource allocation, cloud economics and application scalability.

---

**Shreya Sawan**

B.Tech – Computer Science and Engineering (Data Science)

CSE-DS-A

University Roll Number: 2500321540177

ABES Engineering College, Ghaziabad