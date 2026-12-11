# The full bookworm image ships curl, which the READY check and manual checks use.
FROM node:22.23.3-bookworm
WORKDIR /app
COPY src ./src
COPY test ./test
USER node
EXPOSE 8080
CMD ["node", "src/main.js"]
