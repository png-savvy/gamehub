# GameHub front door: the page that lists the games, and the pass-through to each game's own container. No dependencies.
FROM node:22-alpine
ENV NODE_ENV=production PORT=8080
WORKDIR /app
COPY server.js party.js games.json ./
COPY public ./public
USER node
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=4s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://127.0.0.1:'+(process.env.PORT||8080)+'/healthz',r=>process.exit(r.statusCode===200?0:1)).on('error',()=>process.exit(1))"
CMD ["node", "server.js"]
