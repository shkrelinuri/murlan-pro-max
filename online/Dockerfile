# Build from the top folder: docker build -f online/Dockerfile .
FROM node:22-alpine
WORKDIR /murlan
COPY web/js ./web/js
COPY online/package*.json ./online/
RUN cd online && npm ci --omit=dev
COPY online/server.js ./online/
USER node
EXPOSE 4100
CMD ["node", "online/server.js"]
