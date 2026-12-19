import { firebaseConfig } from "../firebase/config";
import type { FirestoreDocument, FirestoreListResponse } from "../models/domain/Firestore";
import { httpFetch } from "./_httpClient";

const firebaseCollection = "metodos_limpeza"; // TODO: criptografar com .env

const url = `https://firestore.googleapis.com/v1/projects/${firebaseConfig.projectId}/databases/(default)/documents/${firebaseCollection}`;

export const cleaningMethodsService = {

  fetchCleaningMethods: async (): Promise<FirestoreDocument[]> => {

    const res = await httpFetch(`${url}`);
    
    if (!res?.ok) {
      throw new Error(`Erro ao buscar métodos de limpeza: ${res.statusText}`);
    }

    const data: FirestoreListResponse = await res.json();
    // O Firestore retorna um array de objetos, onde cada documento está aninhado
    const resp: FirestoreDocument[] = data.documents;
    return resp;
  },

  // updateCleaningMethods: async (data: ICleaningMethod): Promise<void> => { // TODO: método não testado

  //   const fields = Object.fromEntries(
  //     Object.entries(data).map(([k, v]) => [k, toFirestoreValue(v)])
  //   );

  //   const body = {
  //     fields,
  //     // updateMask: { fieldPaths: Object.keys(data) },
  //   };

  //   const response = await httpFetch(`${url}/${docId}`, {
  //     method: "PATCH",
  //     body: JSON.stringify(body),
  //   } as RequestInit);

  //   if (!response.ok) {
  //     throw new Error(`Erro ao atualizar doc: ${response.statusText}`);
  //   }

  //   return await response.json();
  // },

};