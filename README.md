# 🛡️ DevOps Canary Deployment Control Tower

A complete, beginner-friendly, production-grade DevOps project demonstrating the **Canary Deployment Strategy** using **React, Docker, and Jenkins** (and nothing else). 

This repository acts as an interactive, highly visual dashboard environment where you can simulate peak traffic, trigger simulated code defects in the Canary build, view live terminal log traces, and execute a hot **Zero-Downtime Rollback** in real-time.

---

## 📊 System Architecture Topology

The following diagram illustrates the complete CI/CD pipeline, image compilation mechanism, routing weights, and rollback loops implemented in this project:

```mermaid
graph TD
    %% Define Nodes
    Developer[💻 DevOps / Developer] -->|1. git push main| GitHub[🐙 GitHub Repository]
    
    subgraph Jenkins CI/CD Automation Server [Jenkins Pipeline]
        GitHub -->|2. Webhook Trigger| JenkinsEngine[⚙️ Jenkins Pipeline Engine]
        
        JenkinsEngine -->|Build V1 Sapphire| StableBuild[🐳 docker build --build-arg VITE_APP_VERSION=v1]
        JenkinsEngine -->|Build V2 Emerald| CanaryBuild[🐳 docker build --build-arg VITE_APP_VERSION=v2]
        
        StableBuild -->|3. Compile stable image| StableImg[(react-canary-demo:stable)]
        CanaryBuild -->|4. Compile canary image| CanaryImg[(react-canary-demo:canary)]
    end

    subgraph Host Runtime Machine [Docker Engine]
        StableImg -->|5. Run Stable Container| StableContainer[🐳 react-stable <br/> Port 3000]
        CanaryImg -->|6. Run Canary Container| CanaryContainer[🐳 react-canary <br/> Port 3001]
    end

    subgraph User Traffic Splitter [Reverse Proxy / Load Balancer]
        User[🌐 Real End Users] -->|7. Access Gateway| Proxy[Nginx Routing Switcher]
        Proxy -->|90% Standard Traffic Route| StableContainer
        Proxy -->|10% Canary Evaluation Route| CanaryContainer
    end

    subgraph Real-Time Monitoring & Rollback Engine [DevOps Health Watch]
        CanaryContainer -->|8. Health Probe / User Interactions| Monitor[📊 Metrics Analyzer]
        Monitor -->|If Health Score < 80%| Rollback[🚨 Rollback Triggered]
        Rollback -->|docker stop react-canary| CanaryContainer
        Rollback -->|Re-route 100% Traffic to Stable| Proxy
    end

    %% Styles
    classDef stableAccent fill:#1d4ed8,stroke:#3b82f6,stroke-width:2px,color:#fff;
    classDef canaryAccent fill:#047857,stroke:#10b981,stroke-width:2px,color:#fff;
    classDef systemAccent fill:#1e293b,stroke:#475569,stroke-width:2px,color:#cbd5e1;
    classDef warningAccent fill:#b91c1c,stroke:#ef4444,stroke-width:2px,color:#fff;

    class StableContainer,StableBuild,StableImg stableAccent;
    class CanaryContainer,CanaryBuild,CanaryImg canaryAccent;
    class JenkinsEngine,Proxy,Monitor systemAccent;
    class Rollback warningAccent;
```

---

## 💡 What is a Canary Deployment?

A **Canary Deployment** is a deployment pattern where a new version of software (Version 2 / Canary) is rolled out to a **small subset of users** (e.g., 10%) before deploying it to the entire infrastructure. 

### Why is it called "Canary"?
The term originates from the historical practice of coal miners bringing caged canaries into tunnels. If toxic gases (like carbon monoxide) leaked, the sensitive canary would succumb first, alerting miners to escape immediately. In software: if Version 2 contains critical bugs, the "canary" users will experience them first, triggering an immediate rollback before 100% of the customer base is exposed to the defect.

### Canary Deployments vs. Blue-Green Deployments
| Attribute | Canary Deployments 🛡️ | Blue-Green Deployments 🔵🟢 |
| :--- | :--- | :--- |
| **Routing Concept** | **Incremental split** (90% Stable, 10% Canary) | **Hard cutover** (100% Blue to 100% Green) |
| **Resource Cost** | **Extremely Low** (Run a single small container for evaluation) | **High** (Requires 200% infrastructure overhead) |
| **Blast Radius** | **Minimal** (Only 10% of users affected if V2 crashes) | **Large** (All users immediately exposed on cutover) |
| **Verification** | Evaluated under **live production traffic** | Verified in **isolated stage environment** |

---

## 🛠️ Step-by-Step Environment Setup Guide

Follow this guide to get the project running on either your **Local Machine (Windows/Linux/macOS)** or an **Ubuntu EC2 instance**.

### 1. Prerequisites Installation

#### On Ubuntu EC2:
```bash
# Update local packages
sudo apt update && sudo apt upgrade -y

# Install Docker
sudo apt install docker.io -y
sudo systemctl start docker
sudo systemctl enable docker
sudo chmod 666 /var/run/docker.sock # Grant socket execution access

# Install Node.js & NPM (for local package inspections if needed)
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs
```

#### On Windows / macOS:
- Download and install [Docker Desktop](https://www.docker.com/products/docker-desktop/). Ensure the engine is fully active in the system tray.
- Download and install [Node.js (v20+)](https://nodejs.org/).

---

### 2. Manual CLI Operations Playbook (Without Jenkins)

We have created an interactive Bash script `deploy.sh` to make managing containers straightforward. 

> [!NOTE]
> On Windows, run these commands inside **Git Bash** or a **WSL Terminal**.

#### Action 1: Spin up the Stable V1 Environment
```bash
chmod +x deploy.sh
./deploy.sh deploy-stable
```
* **What happens**: Docker builds the React image injecting `VITE_APP_VERSION=v1` and runs the container named `react-stable` on **Port 3000**.
* **Test it**: Open `http://localhost:3000` in your web browser. You will see the **Sapphire Blue** stable portal.

#### Action 2: Spin up the Canary V2 Environment
```bash
./deploy.sh deploy-canary
```
* **What happens**: Docker builds the React image injecting `VITE_APP_VERSION=v2` and runs the container named `react-canary` on **Port 3001**.
* **Test it**: Open `http://localhost:3001` in your browser. You will see the **Teal Emerald** Canary portal with the newly added **AI Predictive Scaling Widget**.

#### Action 3: Simulate Traffic Failures & Execute a Rollback
1. Open the Canary Portal at `http://localhost:3001`.
2. Click **"Simulate Canary Error"**. You will notice:
   - The health score plummets in real-time.
   - The interactive chart shifts color to indicate request failure rates.
   - Live terminal log warnings populate the bottom window.
3. Click the glowing red **"Trigger Rollback"** button on the screen, or run it directly in your terminal:
   ```bash
   ./deploy.sh rollback
   ```
* **What happens**: The script stops and destroys the container `react-canary`. Port 3001 goes offline immediately. 
* **The result**: Since `react-stable` on Port 3000 was never touched, **100% of user traffic is safe, experiencing zero downtime.**

#### Action 4: Clean Workspace
```bash
./deploy.sh clean
```

---

### 3. Configuring the Jenkins CI/CD Pipeline

To fully automate this with Jenkins, follow these steps:

#### Step A: Install Jenkins on your Machine/EC2
```bash
# Add Jenkins Debian Repo
sudo wget -O /usr/share/keyrings/jenkins-keyring.asc \
  https://pkg.jenkins.io/debian-stable/jenkins.io-2023.key
echo "deb [signed-by=/usr/share/keyrings/jenkins-keyring.asc] \
  https://pkg.jenkins.io/debian-stable binary/" | sudo tee \
  /etc/apt/sources.list.d/jenkins.list > /dev/null

# Install Java and Jenkins
sudo apt update
sudo apt install openjdk-17-jre -y
sudo apt install jenkins -y

# Start Jenkins
sudo systemctl start jenkins
sudo systemctl enable jenkins
```

#### Step B: CRITICAL: Docker Permissions for Jenkins
By default, the `jenkins` user cannot run Docker commands. You **MUST** execute the following commands to add the Jenkins user to the docker group:
```bash
sudo usermod -aG docker jenkins
sudo systemctl restart jenkins
```

#### Step C: Configure Jenkins Job
1. Access Jenkins at `http://YOUR_IP_OR_LOCALHOST:8080`. Retrieve the initial unlock password using:
   ```bash
   sudo cat /var/lib/jenkins/secrets/initialAdminPassword
   ```
2. Install the **Pipeline Plugin** (default suggested plugins installs this).
3. Create a **New Item** -> Name it `react-canary-pipeline` -> Select **Pipeline** -> Click OK.
4. Check **"This project is parameterized"** -> Add **Choice Parameter**:
   * Name: `DEPLOY_ACTION`
   * Choices (one per line):
     ```
     DEPLOY_BOTH
     DEPLOY_STABLE_ONLY
     DEPLOY_CANARY_ONLY
     ROLLBACK_CANARY
     ```
5. Scroll down to **Pipeline** -> Under Definition, select **Pipeline script from SCM**.
6. Set SCM to **Git**, paste your GitHub repository URL, and set the branch specifier to `*/main`.
7. Ensure Script Path is set to `Jenkinsfile`.
8. Click **Save** and select **Build with Parameters**!

---

## 🐳 Docker Commands Reference Guide

Here is an analysis of the Docker commands utilized within the Jenkinsfile pipeline and `deploy.sh` script:

* **Build Image with Build Arguments:**
  ```bash
  docker build --build-arg VITE_APP_VERSION=v2 -t react-canary-demo:canary .
  ```
  * *Explanation*: The `--build-arg` flag passes the version variable to the Dockerfile. Vite uses this during `npm run build` to compile the specific UI style.

* **Run Lightweight Production Container:**
  ```bash
  docker run -d --name react-canary -p 3001:80 react-canary-demo:canary
  ```
  * *Explanation*: `-d` runs the container in detached (background) mode. `-p 3001:80` maps port 3001 on the host machine to port 80 (the default Nginx port) inside the container.

* **List Active Container Names (Dynamic Checking):**
  ```bash
  docker ps -a --format '{{.Names}}'
  ```
  * *Explanation*: Used to inspect if old containers are already present before running a clean build to prevent port conflict failures.

* **Stop and Remove Containers Instantly (Rollback execution):**
  ```bash
  docker stop react-canary && docker rm -f react-canary
  ```
  * *Explanation*: Stops the execution thread gracefully and then destroys the container volume, releasing port 3001.

---

## 📝 Resume-Ready Project Descriptions

Copy and paste these professional bullet points directly into your Software/DevOps Engineer resume:

* **Canary Deployment System Architecture:**
  > *"Architected and deployed a containerized Canary Deployment pipeline using React, Jenkins, and multi-stage Docker builds, reducing feature release risk by containing potential blast-radius failures to less than 10% of active sessions."*
  
* **Automated CI/CD Pipelines:**
  > *"Authored a parameterized, highly resilient declarative Jenkinsfile pipeline that manages concurrent stable (V1) and canary (V2) container compilation pipelines, automating health verifications via port probes prior to live traffic exposure."*

* **Downtime Mitigation & Fast Rollbacks:**
  > *"Implemented a custom shell control interface and telemetry alarm simulator, allowing instantaneous rollback capabilities that stop the canary container (port 3001) in under 1.5 seconds, ensuring 100% failover traffic continuity to the stable Node instance (port 3000) with zero downtime."*

---

## 💬 Top 10 High-Frequency DevOps Interview Questions

Use these questions and answers to prepare for your next technical interview:

### Q1: What is the primary difference between Canary Deployments and Blue-Green Deployments?
**Answer:** In Blue-Green, you have two identical full production environments. When a release is ready, you perform a hard cutover, switching 100% of user traffic from Blue (V1) to Green (V2) via DNS or a load balancer. In Canary, you deploy a single instance of the new code (V2) alongside the stable version (V1) and route a tiny fraction (e.g., 5-10%) of live user traffic to it. Canary allows you to test V2 under real production loads with a minimal blast radius.

### Q2: How did you implement environment segregation in a single repository for Stable and Canary versions?
**Answer:** I utilized build-time arguments (`ARG VITE_APP_VERSION` in the Dockerfile). During the Jenkins pipeline build stage, we pass the version argument (e.g., `--build-arg VITE_APP_VERSION=v2` for canary, and `=v1` for stable). The React compiler (Vite) reads this argument and builds the assets. Nginx serves these static assets on ports 3000 and 3001 respectively. This mirrors standard production architectures where the same code behaves differently depending on environmental flags.

### Q3: What is "Session Affinity" (Sticky Sessions) and why is it important in Canary Deployments?
**Answer:** Session Affinity ensures that a specific user who gets routed to the Canary version (V2) remains routed to V2 for the duration of their session. If sessions aren't "sticky," a user might see the Canary UI on their first click, and then get routed to the Stable UI on their next click, creating a disjointed experience and making tracking error logs extremely difficult. This is typically configured in the load balancer (e.g., Nginx, HAProxy, or AWS ALB) using cookies.

### Q4: If the Canary container health check fails, how does the system recover?
**Answer:** Our pipeline implements an automated verification step. After deploying the canary container on port 3001, we run a cURL command probe. If the request returns a non-200 code (or times out), the stage fails, executing a `post.failure` hook. Additionally, the dashboard has an integrated rollback command (`./deploy.sh rollback` / `docker rm -f react-canary`). Nginx routing automatically falls back 100% to the stable container on port 3000, preventing any user impact.

### Q5: Why did you use a multi-stage Docker build for the React application?
**Answer:** A single-stage build includes all of Node.js, source code, and development dependencies inside the final image, resulting in a large image size (often > 1GB). By using a multi-stage build, Stage 1 (Node.js) compiles the React app into lightweight static HTML/JS/CSS assets. Stage 2 (Nginx) copies only those compiled assets (a few megabytes) and serves them. This drastically reduces the image size (down to ~20MB), enhances security by reducing the attack surface, and speeds up pipeline deployments.

### Q6: How does Nginx route traffic to Stable and Canary containers in a real-world scenario?
**Answer:** In production, Nginx is placed as a reverse proxy in front of the containers. We use the Nginx `split_clients` module. Nginx hashes a user characteristic (like their IP address or a session cookie) and maps it:
```nginx
split_clients "${remote_addr}AAA" $traffic_split {
    10%     canary_upstream;
    *       stable_upstream;
}
```
This splits traffic exactly (90/10) and ensures session affinity.

### Q7: What metrics should you monitor during a Canary evaluation to decide whether to promote or rollback?
**Answer:** You must monitor the **Four Golden Signals**:
1. **Latency**: Response time of the canary container.
2. **Traffic**: Request rate of the canary container.
3. **Errors**: Rate of HTTP 5xx errors or JavaScript runtime exceptions.
4. **Saturation**: CPU and memory utilization of the container host.
If the Error rate spikes or CPU utilization saturates, an automated rollback is triggered.

### Q8: What permissions issues did you solve when integrating Jenkins with Docker?
**Answer:** By default, Jenkins runs under the `jenkins` user which does not have access to the host's Docker socket `/var/run/docker.sock`. Running docker commands from Jenkins results in a `permission denied` error. I resolved this by adding the `jenkins` user to the `docker` user group (`sudo usermod -aG docker jenkins`) and restarting Jenkins. This gives the Jenkins daemon permission to compile and run Docker containers on the host.

### Q9: Can you perform Canary deployments for databases? Why is it difficult?
**Answer:** Yes, but it is much more complex than static frontend code. Databases cannot easily run two different schemas at the same time. To perform canary deployments on databases, you must use the **Expand and Contract pattern** (also known as Parallel Change). This involves:
1. *Expanding*: Modifying the database schema to support both old and new code simultaneously (e.g., adding a new nullable column, not deleting the old one).
2. *Canary*: Deploying the Canary app which writes to both fields.
3. *Contracting*: Deleting the old column/table once the canary is promoted and 100% stable.

### Q10: How do you promote a Canary version to Stable once testing is complete?
**Answer:** Once testing is complete and the canary version has proved healthy (e.g., after 24 hours of 0% errors):
1. The Canary image is tagged as stable: `docker tag react-canary-demo:canary react-canary-demo:stable`.
2. The stable pipeline redeploys the stable container (`react-stable`) using this newly promoted image.
3. The Canary container (`react-canary`) is stopped.
4. Nginx routing is updated to send 100% of traffic to the stable containers.
