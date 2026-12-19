# Supply a reviewed Debian base pinned by sha256 digest (see README).
ARG BASE_IMAGE
FROM ${BASE_IMAGE}
RUN apt-get update && apt-get install -y --no-install-recommends g++ python3 && rm -rf /var/lib/apt/lists/*
COPY compile /usr/local/bin/dsa-compile
COPY run.py /usr/local/bin/dsa-run
RUN chmod 0555 /usr/local/bin/dsa-compile /usr/local/bin/dsa-run && mkdir -p /work
USER 65532:65532
WORKDIR /work
