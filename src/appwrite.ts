// src/appwrite.ts
import { Client, Account, Databases, Storage } from 'appwrite';

const client = new Client();

client
  .setEndpoint('https://sfo.cloud.appwrite.io/v1') // Tu endpoint
  .setProject('68d6cde3002a8cd0c7a2'); // ← ¡Cambia esto!

export const account = new Account(client);
export const databases = new Databases(client);
export const storage = new Storage(client);
export { client };