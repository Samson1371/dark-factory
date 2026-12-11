# The full bookworm image ships curl, which the READY check and manual checks use.
FROM node:22.23.3-bookworm@sha256:69a5713e7f4997e96d579aafd78734810e0dac0dd5ee4621d72c27a2891a4088
WORKDIR /app
COPY src ./src
COPY test ./test
USER node
EXPOSE 8080
CMD ["node", "src/main.js"]
