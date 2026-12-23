FROM node:22-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY server.js engine.js ./
COPY story ./story
COPY direction ./direction
COPY public ./public
USER node
EXPOSE 4900
HEALTHCHECK CMD node -e "require('http').get('http://127.0.0.1:4900/healthz',r=>process.exit(r.statusCode===200?0:1)).on('error',()=>process.exit(1))"
CMD ["node","server.js"]
