# Etapa 1: compila o projeto com Maven e Java 21
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /app
COPY pom.xml .
RUN mvn -q -B dependency:go-offline
COPY src ./src
RUN mvn -q -B clean package -DskipTests

# Etapa 2: imagem leve só com o Java para rodar o .jar
FROM eclipse-temurin:21-jre
WORKDIR /app
RUN useradd --system --uid 1001 app
COPY --from=build /app/target/ctiinsights-0.0.1-SNAPSHOT.jar app.jar
USER app

# O Render define a variável PORT; o Spring lê em server.port=${PORT:8080}
ENV PORT=8080
EXPOSE 8080

# Ajustes para pouca memória (plano gratuito do Render = 512 MB)
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75", "-XX:+UseSerialGC", "-Xss512k", "-XX:TieredStopAtLevel=1", "-jar", "app.jar"]
