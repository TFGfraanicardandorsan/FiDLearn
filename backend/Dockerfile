FROM maven:3.9.12-eclipse-temurin-21 AS build
WORKDIR /app
COPY pom.xml .
RUN mvn dependency:go-offline -DskipTests --no-transfer-progress
COPY src ./src
RUN mvn package -DskipTests --no-transfer-progress
RUN rm -rf target/*-sources.jar

FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=build /app/target/*.jar app.jar
EXPOSE 8081
VOLUME /app/uploads
ENTRYPOINT ["java", "-jar", "app.jar"]
