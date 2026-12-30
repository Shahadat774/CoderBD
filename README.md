

## ✨ Features

- 📝 **Problem management**: add, view and remove coding problems with test cases
- 📤 **Code submission**: supports **Python** and **C++**
- ⚡ **Asynchronous judging**: submissions wait in a BullMQ queue, with automatic retries
- 🔒 **Sandboxed execution**: every submission runs in its own temporary container
- ✅ **Automatic verdicts**: output is compared with the expected output of each test case

## 🏗️ Architecture

```mermaid
flowchart LR
    U([User]) -->|submit code| S[Submit Service]
    S -->|get test cases| P[Problem Service]
    P --- DB[(MongoDB)]
    S -->|save submission| DB
    S -->|add job| Q[(Redis Queue)]
    Q --> W[Code Run Service]
    W -->|run code| D[[Docker Container]]
    W -->|send verdict| S
```

| Service | Folder | Job |
|---|---|---|
| Problem Service | `problem service` | Stores problems and test cases |
| Submit Service | `submit service` | Accepts code, saves it and queues it |
| Code Run Service | `code_run service` | Runs the code and returns the verdict |

## 🔒 Sandbox Limits

| Limit | Value |
|---|---|
| Time | 2 seconds  |
| Memory | 128 MB |
| CPU | 0.5 core |
| Processes | 64 |
| Network | Disabled |
| File system | Read-only (only `/tmp` is writable) |

## 🛠️ Getting Started

### Requirements

- Node.js 22 or newer
- Docker (must be running)

### 1. Clone the project

```bash
git clone https://github.com/Shahadat774/CoderBD.git
cd CoderBD
```

### 2. Start MongoDB and Redis

```bash
docker run -d --name coderbd-mongo -p 27017:27017 mongo
docker run -d --name coderbd-redis -p 6379:6379 redis
```

### 3. Build the C++ image

```bash
printf 'FROM alpine\nRUN apk add --no-cache g++\n' | docker build -t cpp-lite -
```

### 4. Add a `.env` file in each service folder

**`problem service/.env`**
```env
PORT=3001
MONGO_URI=mongodb://127.0.0.1:27017/coderbd
```

**`submit service/.env`**
```env
PORT=3002
MONGO_URI=mongodb://127.0.0.1:27017/coderbd
FIND_PROBLEM_API=http://localhost:3001/problem
```

**`code_run service/.env`**
```env
PORT=3003
UPDATESTATUSAPI=http://localhost:3002/updatestatus
```

Redis is expected at `127.0.0.1:6379`.

### 5. Run the services

Open three terminals in the `CoderBD` folder, one for each service:

```bash
cd "problem service" && npm install && npm run dev
```
```bash
cd "submit service" && npm install && npm run dev
```
```bash
cd "code_run service" && npm install && npm run dev
```

## 📡 API Endpoints

### Problem Service (`localhost:3001`)

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/problems` | Get all problems |
| `GET` | `/problem/:id` | Get one problem |
| `POST` | `/addproblem` | Add a new problem |
| `DELETE` | `/removeproblem` | Remove a problem |

### Submit Service (`localhost:3002`)

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/submit` | Submit code |
| `PUT` | `/updatestatus` | Save the verdict (used by Code Run Service) |

## 🧪 Example

**Add a problem** with `POST http://localhost:3001/addproblem`

```json
{
  "name": "Sum of Two Numbers",
  "description": "Read two numbers and print their sum.",
  "category": "easy",
  "testcase": [
    { "input": "2 3", "output": "5" },
    { "input": "10 20", "output": "30" }
  ]
}
```

**Submit a solution** with `POST http://localhost:3002/submit`

```json
{
  "problemId": "gfff3rtrvv3ve2",
  "language": "py",
  "code": "a, b = map(int, input().split())\nprint(a + b)"
}
```

## 🗺️ Roadmap

- [ ] Docker Compose setup
- [ ] Web frontend

## 👤 Author

**Shahadat** · [GitHub](https://github.com/Shahadat774)

---

<div align="center">

⭐ If you like this project, give it a star!

</div>
