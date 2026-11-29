import { MongoMemoryServer } from "mongodb-memory-server";

// Levanta una única base en memoria para toda la suite y publica su URI
// en el entorno ANES de que los workers arranquen. Nunca se usa Atlas.
let mongod = null;

export default async function globalSetup() {
  mongod = await MongoMemoryServer.create();
  process.env.MONGO_URI = mongod.getUri("fullsport_test");

  return async function teardown() {
    if (mongod) {
      await mongod.stop();
      mongod = null;
    }
  };
}
