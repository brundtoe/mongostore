#Community udgave
# 17. september 2026 eneste image der fungerer når hosten anvender Linix kernel 6.19 og 7.0+ og ubuntu 2024.04 (noble)


FROM mongo:8.0.4-noble

# default user ubuntu has UID and GID 1000
# mongodb user has UID 999 and GID 999

RUN apt-get update \
    && apt-get install -yq \
       vim \
       openssl \
       tzdata \
    && ln -fs /usr/share/zoneinfo/Europe/Copenhagen /etc/localtime \
    && dpkg-reconfigure -f noninteractive tzdata \
    && apt-get clean \
    && rm -rf /var/lib/apt/lists/*

USER 999:999
