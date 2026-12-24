FROM node:22-alpine
ENV NODE_ENV=production DATA_DIR=/data PORT=4880
WORKDIR /app
COPY package.json server.js party.js ./
COPY story ./story
COPY public ./public
RUN mkdir -p /data && chown node:node /data
USER node
VOLUME /data
EXPOSE 4880
HEALTHCHECK CMD node -e "require('http').get('http://127.0.0.1:4880/healthz',r=>process.exit(r.statusCode===200?0:1)).on('error',()=>process.exit(1))"
CMD ["node","server.js"]
