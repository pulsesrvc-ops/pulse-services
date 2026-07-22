# syntax=docker/dockerfile:1
############################################################
#  CONTAINER — WEBHOOK WHATSAPP (Meta) • Python + Gunicorn  #
############################################################
# • Python 3.13-slim  → imagem enxuta
# • Flask 3 + Gunicorn 22
# • Usuário não-root (app)
# • Health-check com curl /health
# • Timeout Gunicorn 120 s  (evita falso timeout em TLS)
############################################################

FROM python:3.13-slim AS base

# ───── dependências básicas ───────────────────────────────
RUN apt-get update -qq \
 && apt-get install -y --no-install-recommends openssl curl tini \
 && rm -rf /var/lib/apt/lists/*

# ───── diretório da aplicação ─────────────────────────────
WORKDIR /usr/src/app

# ───── dependências Python (runtime) ──────────────────────
RUN pip install --no-cache-dir --upgrade pip \
    && pip install --no-cache-dir \
       Flask==3.0.0 \
       gunicorn==22.0.0 \
       openai==1.93.2 \
       requests==2.32.4 \
       google-genai==1.24.0 \
       pymongo==4.13.2 \
       requests==2.32.4 \
       Werkzeug==3.1.3 \
       PyJWT==2.10.1 \
       Flask-SocketIO==5.5.1 \
       flask-cors==6.0.1


# ───── copia o código ─────────────────────────────────────
COPY . .

# ───── usuário não-root ───────────────────────────────────
RUN addgroup --system app && adduser --system --ingroup app app \
 && chown -R app:app /usr/src/app
USER app

# ───── variáveis de ambiente ──────────────────────────────
# Apenas variáveis de comportamento não-sensíveis.
# Segredos (API keys, tokens) NÃO devem estar aqui —
# são injetados em runtime via env_file / secrets do orquestrador.
ENV PYTHONUNBUFFERED=1 \
    FLASK_ENV=production \
    PORT=3000

# ───── expõe porta interna HTTP ───────────────────────────
EXPOSE 3000

# ───── health-check simples (/health) ─────────────────────
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s CMD \
  curl -fs http://localhost:${PORT}/health || exit 1

# ───── inicia Gunicorn ────────────────────────────────────
ENTRYPOINT ["/usr/bin/tini","--"]
CMD ["gunicorn", "-k", "gthread", "-w", "1", "-b", "0.0.0.0:3000", "--timeout", "120", "app:app"]