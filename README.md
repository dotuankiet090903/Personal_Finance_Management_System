# 💰 Personal Finance Management System

![FastAPI](https://img.shields.io/badge/FastAPI-005571?style=flat&logo=fastapi)
![Docker](https://img.shields.io/badge/Docker-Enabled-blue?logo=docker)
![Redis](https://img.shields.io/badge/Redis-Caching-red?logo=redis)

Welcome to the **Personal Finance Management System**, a comprehensive backend application built to help users manage their personal finances securely and efficiently.

## 🌟 Overview
This ecosystem provides a set of robust tools for managing personal finance data. By combining a modern FastAPI backend with Redis caching and Docker containerization, the application is both performant and extremely easy to run across different environments. 

*(For a deep dive into the architecture and business logic, please refer to the `Final.docx` document included in the directory.)*

---

## 🚀 Quick Setup & Installation

You have two primary ways to run this API: **Locally via Python** or **Containerized via Docker**.

### Option A: Run Locally (Virtual Environment)
Great for development and debugging.

1. **Create and Activate Virtual Environment:**
   *Windows:*
   ```powershell
   python -m venv .venv
   .\.venv\Scripts\activate
   ```

2. **Install Dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

3. **Start Required Services:**
   Ensure you have a local Redis instance running. (Example using Docker):
   ```bash
   docker run -d --name my-redis -p 6379:6379 redis
   ```

4. **Run the FastAPI App:**
   ```bash
   uvicorn main:app --reload
   ```

---

### Option B: Run via Docker Compose (Recommended)
The easiest way to spin up the entire stack, including the backend and Redis dependencies seamlessly.

1. **Start Everything:**
   ```bash
   # Builds the image and runs the containers interactively
   docker-compose up --build
   
   # Or run in the background (detached):
   docker-compose up -d
   ```

2. **Stop the Application:**
   ```bash
   docker-compose down
   ```

---

## 📂 Project Structure Tour
- **`main.py`**: Enterprise FastAPI entry point with endpoints.
- **`config.py`**: Configuration defaults and environment variable management.
- **`security.py` / `tokens.py`**: Security mechanisms, JWT management, and authentication logic.
- **`cache.py`**: Redis caching integrations for speed optimizations.
- **`Front-end/`**: Basic UI stubs / assets for connecting to the backend.
- **`Final.docx`**: Comprehensive system specification and workflow diagrams.
