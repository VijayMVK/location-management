FROM node:lts-slim AS build
WORKDIR /src
RUN npm install -g @angular/cli

COPY package*.json ./
RUN npm ci

COPY . ./
RUN ng build --configuration=dev

FROM nginx:stable AS final
EXPOSE 80
COPY --from=build src/dist/location-mgmt-fe/browser  /usr/share/nginx/html

# docker build -t location-management .
# docker run -p 4200:80 location-management
