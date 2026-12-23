FROM node:22-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY server.js engine.js ./
COPY story ./story
COPY public ./public
USER node
EXPOSE 4850
HEALTHCHECK CMD node -e "require('http').get('http://127.0.0.1:4850/healthz',r=>process.exit(r.statusCode===200?0:1)).on('error',()=>process.exit(1))"
CMD ["node","server.js"]
