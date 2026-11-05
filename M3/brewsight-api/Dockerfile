# etapa 1: compila a aplicação. O cache guarda as dependências entre os builds
FROM eclipse-temurin:21-jdk AS build
WORKDIR /app
COPY .mvn .mvn
COPY mvnw pom.xml ./
COPY src src
RUN --mount=type=cache,target=/root/.m2 ./mvnw -q -B package -DskipTests

# etapa 2: imagem final só com o Java de execução e o .jar
FROM eclipse-temurin:21-jre
WORKDIR /app
RUN useradd --system brewsight
COPY --from=build /app/target/*.jar app.jar
USER brewsight
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
