# Docker Learning Documentation
## Building and Running a Simple App Container with Dockerfile & Docker Compose

### 1. What I accomplished

I created a Dockerfile to build a simple web application container using **Nginx Alpine**.

Then, I started creating a Docker Compose configuration to manage multiple services:

- `simple-app`: A web application served by Nginx.
- `mydb`: A PostgreSQL database.

The goal was to run the application and database together using Docker Compose, configure port mapping, manage environment variables, and persist database data using Docker volumes.

---

### 2. Dockerfile Configuration

My initial Dockerfile:

```dockerfile
FROM nginx:alpine
COPY index.html /usr/share/nginx/html
EXPOSE 8000
```

**Problem: Incorrect exposed port**

Nginx listens on port 80 by default, not 8000.

Corrected Dockerfile:

```dockerfile
FROM nginx:alpine
COPY index.html /usr/share/nginx/html/
EXPOSE 80
```

**What I learned:**

- `FROM`: Defines the base image.
- `COPY`: Copies application files into the image.
- `EXPOSE`: Documents the port the container is expected to listen on.
- Nginx uses port 80 by default.

To access the application through port 8000 on my machine:

```bash
docker build -t my-nginx .
docker run -d -p 8000:80 --name my-web my-nginx
```

Remember:

`HOST_PORT:CONTAINER_PORT`

Port 8000 belongs to my machine, while port 80 belongs to Nginx inside the container.

---

### 3. Docker Compose Configuration

I started creating a Compose file to run the application and PostgreSQL database together.

My intended services:

- `simple-app`: Built from my own Dockerfile.
- `mydb`: Uses the official PostgreSQL 16 Alpine image.

#### Problem 1: Incorrect ports syntax

Incorrect:

```yaml
ports: "9007:80"
```

Correct:

```yaml
ports:
  - "9007:80"
```

**What I learned:**

Compose expects ports to be defined as a YAML list.

The same applies to PostgreSQL:

```yaml
ports:
  - "9005:5432"
```

#### Problem 2: Incorrect env_file path

My initial configuration:

```yaml
env_file: /home/ma/Learning-Docker-path/habit-tracker/.
```

The problem was that I specified a directory instead of an environment file.

Correct example:

```yaml
env_file:
  - ./config/.env
```

If the `.env` file is in another directory, I must provide its relative or absolute path.

#### Problem 3: Understanding env_file vs environment

These two configurations have different purposes.

**env_file:**

```yaml
env_file:
  - ./config/.env
```

Loads variables from a file into the container.

**environment:**

```yaml
environment:
  POSTGRES_USER: ${DB_USER}
  POSTGRES_PASSWORD: ${DB_PASSWORD}
  POSTGRES_DB: ${DB_NAME}
```

Defines environment variables inside the container.

Important distinction:

`${DB_USER}` is interpolated by Docker Compose before the container starts.

Compose automatically reads a default `.env` file beside the Compose file for interpolation. If the variables are in another location, I can use:

```bash
docker compose --env-file ./config/.env up -d
```

#### Problem 4: Incorrect volume declaration

My initial configuration:

```yaml
volumes:
  mydb:
    mydb
```

This is invalid Compose syntax.

Correct configuration:

```yaml
services:
  mydb:
    volumes:
      - habit-db-data:/var/lib/postgresql/data

volumes:
  habit-db-data:
```

**What I learned:**

- The service-level `volumes` section mounts storage into the container.
- The top-level `volumes` section declares named volumes.
- PostgreSQL stores its database data in `/var/lib/postgresql/data`.
- Named volumes allow database data to persist beyond the lifecycle of a container.

---

### 4. Final Docker Compose Example

```yaml
services:
  simple-app:
    build: ./simple-docker
    ports:
      - "9007:80"

  mydb:
    image: postgres:16-alpine
    environment:
      POSTGRES_USER: ${DB_USER}
      POSTGRES_PASSWORD: ${DB_PASSWORD}
      POSTGRES_DB: ${DB_NAME}
    ports:
      - "9005:5432"
    volumes:
      - habit-db-data:/var/lib/postgresql/data

volumes:
  habit-db-data:
```

Example `.env` file:

```env
DB_USER=admin
DB_PASSWORD=your_password
DB_NAME=habit_tracker
```

The `.env` file should not be committed to GitHub.

---

### 5. Understanding Named Volumes vs Bind Mounts

I learned the difference between these two storage approaches.

**Named volume:**

```yaml
volumes:
  - habit-db-data:/var/lib/postgresql/data
```

Docker manages the storage location.

**Bind mount:**

```yaml
volumes:
  - ./database:/var/lib/postgresql/data
```

Maps a specific directory on my host machine into the container.

Both can persist data, but they differ in how storage is managed.

---

### 6. Docker Compose Command Troubleshooting

#### Problem: Incorrect config command

I executed:

```bash
docker compose config .
```

Received:

```text
no such service: .
```

**Why did this happen?**

Docker Compose interpreted `.` as a service name rather than a directory.

Correct command:

```bash
docker compose config
```

This validates and displays the resolved Compose configuration.

Important distinction:

```bash
docker build .
```

Here, `.` represents the current directory as the Docker build context.

However:

```bash
docker compose config
```

Does not require `.`.

---

### 7. Important Commands to Remember

| Command | Purpose |
|---|---|
| `docker build -t my-nginx .` | Build an image |
| `docker images` | List images |
| `docker run -d -p 8000:80 my-nginx` | Run a container with port mapping |
| `docker compose config` | Validate and display Compose configuration |
| `docker compose config --services` | List Compose services |
| `docker compose up -d --build` | Build and start services |
| `docker compose ps` | Check service status |
| `docker compose logs` | View service logs |
| `docker compose down` | Stop and remove containers and networks |
| `docker compose down -v` | Also remove declared named volumes |

**Warning:** `docker compose down -v` can delete your PostgreSQL persisted data. Use it carefully.

---

### 8. Questions to Test My Understanding

**Q1. Why does Nginx use port 80 instead of 8000 in my Dockerfile?**

Because Nginx listens on port 80 by default. I can map any available host port to that internal port.

**Q2. What is the difference between `EXPOSE` and `-p`?**

`EXPOSE` documents the container port. `-p` actually publishes and maps the port to the host.

**Q3. What is the difference between `build` and `image` in Compose?**

- `build`: Builds an image using a Dockerfile.
- `image`: Uses an existing image, downloading it if necessary.

**Q4. Why do we use a named volume with PostgreSQL?**

To preserve database data even when the container is removed or recreated.

**Q5. What is the difference between `env_file` and `environment`?**

`env_file` loads variables from a file into the container. `environment` explicitly defines container environment variables.

**Q6. Why does `.env` need to be beside the Compose file in the default configuration?**

Because Compose automatically looks for `.env` in the project directory for variable interpolation. An alternative path can be specified using `--env-file`.

**Q7. Why must ports be written as a YAML list?**

Because Compose expects a list of port mappings, even if there is only one port.

**Q8. What does `docker compose config` do?**

It parses, validates, and displays the resolved Compose configuration before starting containers.

---

### 9. My Learning Summary

During this exercise, I practiced:

- Creating a Dockerfile from an Nginx Alpine base image.
- Copying application files into the Nginx web root.
- Understanding container ports versus host ports.
- Building and running a simple web application container.
- Creating a Docker Compose file with multiple services.
- Configuring a PostgreSQL container.
- Managing environment variables and `.env` files.
- Understanding named volumes and bind mounts.
- Troubleshooting Dockerfile and Docker Compose configuration errors.

**My main achievement:** I created a Dockerfile for a simple Nginx application and worked on a Docker Compose configuration intended to run the application alongside a PostgreSQL database.
