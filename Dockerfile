FROM node:20-alpine
WORKDIR /app
COPY . .
EXPOSE 5050 5175
CMD ["npm", "start"]