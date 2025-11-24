Phase 2:
MongoDB on port 27020

You can now connect from microservices using:

mongodb://mongo:27020/?replicaSet=rs0


And locally (Compass):

mongodb://localhost:27020/?replicaSet=rs0

✔ Zookeeper & Kafka

Kafka will be reachable from:

Inside containers:

kafka:9092


Host machine:

localhost:29092

✔ Redis

Redis is reachable via:

redis:6379


Local PC:

localhost:6379

✔ NGINX gateway

Will listen on:

http://localhost:8080


Later all services will be accessed as:

http://localhost:8080/api/auth/
http://localhost:8080/api/flights/
http://localhost:8080/api/pricing/
http://localhost:8080/api/booking/
...




















docker-compose up -d