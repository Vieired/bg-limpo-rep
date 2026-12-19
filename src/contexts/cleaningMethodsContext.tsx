import {
    createContext,
    useCallback,
    useContext,
    useState
} from "react";
import type { ICleaningMethod } from "@/shared/models/CleaningMethods";
import { firebaseConfig } from "@/shared/firebase/config";
import type { FirestoreDocument } from "@/shared/models/domain/Firestore";
import { cleaningMethodsService } from "@/shared/services/cleaningMethodsService";
import { firestoreDocToJson } from "@/shared/helpers/firestoreToJS";

interface CleaningMethodsContext {
    isLoading: boolean;
    cleaningMethods: ICleaningMethod[] | null;
    fetchCleaningMethods: () => void;
}

const CleaningMethodsContext = createContext<CleaningMethodsContext>({} as CleaningMethodsContext);

export function CleaningMethodsProvider({ children }: { children: React.ReactNode }) {

    const [cleaningMethods, setCleaningMethods] = useState<ICleaningMethod[] | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    const fetchCleaningMethods = useCallback(() => {

        setIsLoading(true);
        
        const mappingArrayFirestoreDocumentToArrayCleaningMethods = (cleaningMethods: FirestoreDocument[]): ICleaningMethod[] => {
            return cleaningMethods.map((x: FirestoreDocument) => {
                return {
                    ...firestoreDocToJson(x) as ICleaningMethod,
                    id: x.name?.split(`projects/${firebaseConfig.projectId}/databases/(default)/documents/metodos_limpeza/`)[1],
                } as ICleaningMethod; // casting do tipo Record<string, any> para ICleaningMethod
            }) as ICleaningMethod[];
        }

        cleaningMethodsService.fetchCleaningMethods()
            .then((resp: FirestoreDocument[]) => {
                setCleaningMethods(
                    mappingArrayFirestoreDocumentToArrayCleaningMethods(resp)
                );
            })
            .finally(() => setIsLoading(false));
    }, []);

    return (
        <CleaningMethodsContext.Provider value={{
            isLoading,
            cleaningMethods,
            fetchCleaningMethods,
        }}>
            {children}
        </CleaningMethodsContext.Provider>
    );
}

// eslint-disable-next-line react-refresh/only-export-components
export const useCleaningMethods = () => useContext(CleaningMethodsContext);
