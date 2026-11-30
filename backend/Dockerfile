# ---- Build ----
FROM eclipse-temurin:21-jdk AS build
WORKDIR /src
COPY .mvn .mvn
COPY mvnw pom.xml ./
RUN chmod +x mvnw && ./mvnw -q -B dependency:go-offline
COPY src src
RUN ./mvnw -q -B package -DskipTests

# ---- Runtime ----
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
RUN addgroup -S fidlearn \
 && adduser -S -G fidlearn fidlearn \
 && mkdir -p /app/uploads \
 && chown -R fidlearn:fidlearn /app
COPY --from=build /src/target/*.jar /app/app.jar
USER fidlearn
EXPOSE 8081
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75", "-jar", "/app/app.jar"]
