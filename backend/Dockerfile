FROM node:25-alpine

WORKDIR /app

COPY package*.json ./

RUN npm install --omit=dev

COPY . .

ENV NODE_ENV=production
ENV PORT=5000
ENV JWT_SECRET=super_secret_rausch_key_12345!
ENV DB_FILE=/app/data/database.sqlite

RUN mkdir -p /app/data /app/logs

EXPOSE 5000

CMD ["node", "src/server.js"]
