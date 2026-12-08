# Thread : UI Next.js + pipeline Python dans une seule image.
# Les routes /api/review et /api/search lancent .venv/bin/python scripts/*.py depuis /app.

# --- 1. Build de l'UI ---
FROM node:22-bookworm-slim AS ui
WORKDIR /app/ui
COPY ui/package.json ui/package-lock.json ./
RUN npm ci
COPY ui/ ./
RUN npm run build

# --- 2. Image finale : Node + Python ---
FROM node:22-bookworm-slim
RUN apt-get update \
    && apt-get install -y --no-install-recommends python3 python3-venv \
    && rm -rf /var/lib/apt/lists/*
WORKDIR /app

COPY requirements.txt ./
RUN python3 -m venv .venv && .venv/bin/pip install --no-cache-dir -r requirements.txt

# Code Python + données (docs/, chroma_db/, historiques/, ...), filtrés par .dockerignore
COPY . .
COPY --from=ui /app/ui ./ui

ENV NODE_ENV=production REVIEW_ROOT=/app PORT=3000
EXPOSE 3000
WORKDIR /app/ui
CMD ["npm", "start"]
