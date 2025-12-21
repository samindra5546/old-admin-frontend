# Build stage
FROM node:20-alpine AS builder
WORKDIR /app
COPY package.json ./
RUN yarn --no-lockfile
COPY . .
RUN yarn build

# Run stage
FROM nginx:alpine

COPY --from=builder /app/build /usr/share/nginx/html

RUN printf \
"server {\n\
    listen 3000;\n\
    server_name _;\n\
    root /usr/share/nginx/html;\n\
    index index.html;\n\
    location / { try_files \$uri \$uri/ /index.html; }\n\
}\n" > /etc/nginx/conf.d/default.conf

EXPOSE 3000
CMD ["nginx", "-g", "daemon off;"]
