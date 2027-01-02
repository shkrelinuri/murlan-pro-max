# Build from the top folder: docker build -f online/Dockerfile .
# Accounts are in /data, so that folder has to be a volume: docker run -v murlan:/data -p 4100:4100 murlan
FROM node:24-alpine
WORKDIR /murlan
COPY web/js ./web/js
COPY online/package*.json ./online/
RUN cd online && npm ci --omit=dev && mkdir /data && chown node /data
COPY online/server.js online/hall.js online/accounts.js ./online/
USER node
ENV DATA=/data/murlan.db
VOLUME /data
EXPOSE 4100
CMD ["node", "online/server.js"]
