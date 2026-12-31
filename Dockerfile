# Serve para Docker Desktop, VPS e outros sistemas de 64 bits: compila para a máquina onde corre.
FROM rust:1-slim-bookworm AS compilar
WORKDIR /app
COPY servidor/Cargo.toml servidor/Cargo.lock ./
COPY servidor/src src
RUN cargo build --release --locked && mkdir /vazio

FROM debian:bookworm-slim
COPY --from=compilar /app/target/release/quem-levo-servidor /usr/local/bin/
COPY web /web
COPY --from=compilar --chown=10001:10001 /vazio /dados
USER 10001:10001
ENV WEB=/web DADOS=/dados RETRATOS=/retratos ESCUTAR=0.0.0.0 PORTA=8080
VOLUME /dados
EXPOSE 8080
HEALTHCHECK --interval=60s --timeout=5s --start-period=10s CMD ["quem-levo-servidor", "saude"]
CMD ["quem-levo-servidor"]
