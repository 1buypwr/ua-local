FROM python:3.13-alpine
WORKDIR /app
COPY server.py ua-local.js uakino.js ./
EXPOSE 8787
ENTRYPOINT ["/usr/local/bin/python", "-Bu", "/app/server.py"]
