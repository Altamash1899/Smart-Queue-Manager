# ---- build stage ----
FROM maven:3.9-eclipse-temurin-17 AS build
WORKDIR /app
COPY backend/pom.xml .
RUN mvn -B dependency:go-offline
COPY backend/src ./src
RUN mvn -B package -DskipTests

# ---- runtime stage ----
FROM eclipse-temurin:17-jre
WORKDIR /app
COPY --from=build /app/target/smart-queue-manager-1.0.0.jar app.jar
EXPOSE 8080
ENV TZ=Asia/Kolkata
ENV JAVA_TOOL_OPTIONS="-Xmx350m -Xss256k -XX:+UseContainerSupport -Duser.timezone=Asia/Kolkata"
ENTRYPOINT ["sh", "-c", "java $JAVA_TOOL_OPTIONS -jar /app/app.jar"]
