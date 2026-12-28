FROM node:22-alpine AS public-ui
WORKDIR /src/frontend
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

FROM node:22-alpine AS admin-ui
WORKDIR /src/admin-ui
COPY admin-ui/package*.json ./
RUN npm ci
COPY admin-ui/ ./
RUN npm run build

FROM maven:3-eclipse-temurin-21 AS build
WORKDIR /src/backend
COPY backend/pom.xml ./
COPY backend/src ./src
COPY --from=public-ui /src/frontend/dist /src/frontend/dist
COPY --from=admin-ui /src/admin-ui/dist /src/admin-ui/dist
RUN mvn -B -q package -DskipTests

FROM eclipse-temurin:21-jre
RUN useradd --system app
COPY --from=build /src/backend/target/application-admin-1.0.0.jar /app.jar
USER app
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "/app.jar"]
