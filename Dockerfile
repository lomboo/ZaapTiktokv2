FROM node:20-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --omit=dev

# Copy source files
COPY . .

# Move frontend files to public/
RUN mkdir -p public && \
    cp index.html public/ && \
    cp style.css public/ && \
    cp app.js public/

EXPOSE 3000

CMD ["node", "server.js"]
