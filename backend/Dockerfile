FROM amazoncorretto:25-al2023-jdk AS build
WORKDIR /workspace
COPY mvnw .
COPY .mvn .mvn
COPY pom.xml .
RUN dnf install -y tar gzip && dnf clean all
RUN ./mvnw -B dependency:go-offline
COPY src src
RUN ./mvnw -B package -DskipTests

FROM amazoncorretto:25-al2023-headless
WORKDIR /app
RUN dnf install -y shadow-utils \
    && useradd --system --no-create-home --shell /sbin/nologin medicart \
    && dnf clean all
USER medicart
COPY --from=build --chown=medicart:medicart /workspace/target/medicart-backend.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]