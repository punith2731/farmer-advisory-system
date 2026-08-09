# Production deployment

This repository includes a Docker Compose deployment for the React frontend, Spring Boot gateway, FastAPI/RAG service, and MySQL database.

## Before deployment

1. **Rotate any key that was ever exposed** and create fresh provider keys.
2. Copy the environment template without committing it:

   ```bash
   cp .env.example .env
   ```

3. Set every required deployment value in `.env`:

   ```env
   EMAILJS_SERVICE_ID=service_xxxxx
   EMAILJS_TEMPLATE_ID=template_xxxxx
   EMAILJS_PUBLIC_KEY=your_emailjs_public_key
   JWT_SECRET=a-long-random-secret-of-at-least-32-characters
   MYSQL_DATABASE=farmerdb
   MYSQL_USER=farmerapp
   MYSQL_PASSWORD=a-strong-database-password
   MYSQL_ROOT_PASSWORD=another-strong-root-password
   ALLOWED_ORIGINS=https://your-domain.example
   APP_PORT=8088
   ```

   `OPENAI_API_KEY` is optional. Without it, the chatbot returns PDF-extracted answers; with it, answers are rewritten while remaining constrained to the retrieved PDF context.

4. Make sure DNS/reverse proxy/TLS sends your public domain to port `APP_PORT`. HTTPS should be terminated by your host, Cloudflare, Caddy, or Nginx.

## Start

```bash
docker compose up --build -d
```

The frontend is available at `http://SERVER_IP:8088` until a domain/TLS reverse proxy is configured. The browser calls `/api` on the same origin; the frontend container proxies that path internally to the protected gateway.

## Verify

```bash
docker compose ps
docker compose logs -f gateway python-api
curl http://localhost:8088/
```

## Notes

- The Python image builds `vectorstore/` from every PDF in `data/` during Docker image creation. Rebuild the Python image whenever PDFs change.
- MySQL data is stored in the named `mysql_data` volume, so users, OTPs, and chat history survive restarts.
- In-process endpoint rate limiting is included. For multiple gateway replicas, replace it with a shared Redis/API-gateway rate limit.
- The included price forecast uses the bundled historical mandi dataset. Update it regularly before relying on it for real selling decisions.
