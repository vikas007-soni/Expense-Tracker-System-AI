# syntax=docker/dockerfile:1.4

FROM --platform=linux/amd64 kong:latest

# Kong Configuration
ENV KONG_DATABASE=off
ENV KONG_DECLARATIVE_CONFIG=/usr/local/kong/declarative/kong.yml

# Logging
ENV KONG_PROXY_ACCESS_LOG=/dev/stdout
ENV KONG_ADMIN_ACCESS_LOG=/dev/stdout
ENV KONG_PROXY_ERROR_LOG=/dev/stderr
ENV KONG_ADMIN_ERROR_LOG=/dev/stderr
ENV KONG_LOG_LEVEL=debug

# Ports
ENV KONG_ADMIN_LISTEN=0.0.0.0:8001
ENV KONG_PROXY_LISTEN=0.0.0.0:8000

# Custom Plugin
ENV KONG_PLUGINS=bundled,custom-auth
# ENV KONG_LUA_PACKAGE_PATH=/usr/local/share/lua/5.1/?.lua;;

USER root

# Create plugin directory
RUN mkdir -p /usr/local/share/lua/5.1/kong/plugins/custom-auth

# Copy plugin files
COPY custom-plugins/custom-auth/handler.lua \
    /usr/local/share/lua/5.1/kong/plugins/custom-auth/

COPY custom-plugins/custom-auth/schema.lua \
    /usr/local/share/lua/5.1/kong/plugins/custom-auth/

COPY custom-plugins/custom-auth/init.lua \
    /usr/local/share/lua/5.1/kong/plugins/custom-auth/

# Copy declarative config
RUN mkdir -p /usr/local/kong/declarative

COPY config/kong.yml \
    /usr/local/kong/declarative/kong.yml

# Set ownership
RUN chown -R kong:kong /usr/local/share/lua/5.1/kong/plugins/custom-auth && \
    chown -R kong:kong /usr/local/kong/declarative

USER kong

EXPOSE 8000
EXPOSE 8001
EXPOSE 8443
EXPOSE 8444

ENTRYPOINT ["/docker-entrypoint.sh"]

CMD ["kong", "docker-start"]