# Rival Park - one container, many separate parties (gateway.js). See README "Hosting".
FROM node:22-alpine
ENV NODE_ENV=production PORT=4600
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY server.js gateway.js ./
COPY public ./public
USER node
EXPOSE 4600
HEALTHCHECK --interval=30s --timeout=4s --start-period=10s --retries=3 \
  CMD node -e "require('http').get('http://127.0.0.1:'+(process.env.PORT||4600)+'/healthz',r=>process.exit(r.statusCode===200?0:1)).on('error',()=>process.exit(1))"
CMD ["node", "gateway.js"]
