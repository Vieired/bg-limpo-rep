import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { FaArrowLeft as LeftIcon, FaCheck } from 'react-icons/fa';
import { useFormik } from "formik";
import Skeleton from "react-loading-skeleton";
import { httpFetchLudopedia } from "@/shared/services/_httpClient";
import { settingsService } from "@/shared/services/settingsService";
import Button from "@/components/Inputs/Button";
import InputRange from "@/components/Inputs/InputRange";
import { FirebaseError } from "firebase/app";
import { Container, Content, Buttons } from "./styles";


interface LudopediaGame {
    id_jogo: number;
    nm_jogo: string;
    thumb: string;
}

interface LudopediaGameList {
    colecao: LudopediaGame[],
    pagina: number,
    qt_base: number,
    qt_exp: number,
    total: number,
    vl_custo_total: number,
}

const Settings: React.FC = () => {

    const navigate = useNavigate();

    const [ cleaningFrequency, setCleaningFrequency ] = useState<number>(0);
    const [ isLoading, setIsLoading ] = useState<boolean>(true);
    const [ accessToken, setAccessToken ] = useState(null);
    const [ ludopediaGameList, setLudopediaGameList ] = useState<LudopediaGameList | null>(null);

    const queryString = window.location.search;
    const parametros = new URLSearchParams(queryString);
    const code = parametros.get('code');
    const URI = "http://localhost:5173/settings";
    
    const handleLudopediaPostClick = async () => {
        try {
            const res = await fetch(
                `https://ludopedia.com.br/tokenrequest?grant_type=${code}`,
                {
                    method: "POST",
                    body: JSON.stringify({
                        code: code,
                        client_id: "6d694920c08c797e", // app_id | TODO: remover do versionamento
                        client_secret: "66e1f059bcfb6fe9900917e0d034f87f", // app_key | TODO: remover do versionamento
                        redirect_uri: URI,
                    }),
                }
            )

            if (!res?.ok) {
                throw new Error(`Erro ao buscar jogos: ${res.statusText}`);
            }

            const data = await res.json();

            console.log("handleLudopediaPostClick data: ", data);
            setAccessToken(data.access_token);

        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        } catch (err) {
            return {
                valid: false,
                error: "NETWORK_ERROR",
            };
        }
    }

    const handleLudopediaListGamesClick = async () => {

        const params = new URLSearchParams({
            // page: "2", // default "1"
            rows: "200",
            tp_jogo: "t" // "t" | "b" | "e",
        });

        try {
            const res = await httpFetchLudopedia(
                `https://bg-limpo-ludopedia.logominus.workers.dev/colecao?${params}`,
                {
                    method: "GET",
                    headers: {
                        // eslint-disable-next-line @typescript-eslint/no-explicit-any
                        "X-Ludopedia-Token": accessToken as any
                    },
                },
            );

            if (!res?.ok) {
                throw new Error(`Erro ao buscar jogos: ${res.statusText}`);
            }

            // const data = await res.json();

            if (res.status === 401) {
                toast.error("Sessão expirada (401)");
                throw new Error("Sessão expirada");
            }

            if (res.status === 403) {
                const msgError = "Usuário sem permissão para este conteúdo (403)";
                toast.error(msgError);
                throw new Error(msgError);
            }

            if (!res.ok) {
                const body = await res.text();
                toast.error(`[HTTP ${res.status}] ${JSON.parse(body).error.message}`);
                throw new Error(`[HTTP ${res.status}] ${body}`);
            }

            const data: LudopediaGameList = await res.json();
            setLudopediaGameList(data);
            console.log("Jogos: ", data);

        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        } catch (err) {
            return {
                valid: false,
                error: "NETWORK_ERROR",
            };
        }
    }

    const handleSubmit = (data: { limitInDays: number }) => {

        settingsService.updateSettings({cleaning_frequency: data.limitInDays})
            .then(() => {
                toast.success("Frequência de limpezas alterada com sucesso.", {
                    toastId: "notification-message",
                });
        
                navigate('/');
            })
            .catch((error: FirebaseError) => {
                const errorCode = error.code;
                const errorMessage = error.message;
                toast.error(`Erro ao tentar alterar Frequência de limpezas (${errorMessage}).`, {
                    toastId: "notification-message",
                });
                console.log("Error: ", errorCode, errorMessage);
                // throw new Error(error.response?.data?.Message || 'Error');
            });
        
    }

    const formik = useFormik({
        onSubmit: handleSubmit,
        enableReinitialize: true,
        initialValues: {
            limitInDays: cleaningFrequency
        },
    });

    useEffect(() => {
        settingsService.fetchSettings()
            .then((cleaningFrequency: number) => {
                setCleaningFrequency(cleaningFrequency);
                setIsLoading(false);
            })
    }, []);

    return (
        <Container>
            <Content>
                <nav>
                    <Button
                        btntheme="secondary"
                        onClick={() => navigate('/')}
                        title="Configurações"
                    >
                        <LeftIcon /> Voltar
                    </Button>
                </nav>
                <h2>Configurações</h2>
                <small>v.2.1</small>

                <div>
                    <a href={`https://ludopedia.com.br/oauth?app_id=6d694920c08c797e&redirect_uri=${URI}`}>
                        Solicitar código de acesso à Ludopedia
                    </a>
                    <Button onClick={handleLudopediaPostClick}>Autenticar</Button>
                    <Button onClick={handleLudopediaListGamesClick} disabled={!accessToken}>Obter Coleção</Button>
                </div>

                <form onSubmit={formik.handleSubmit}>
                    {isLoading ? (
                        <Skeleton
                            height={20+46+15}
                            baseColor="#00000017"
                            highlightColor="#00000047"
                        />
                    ) : (
                        // <InputNumber
                        //     name="limitInDays"
                        //     label="Frequência de Limpeza (dias)"
                        //     placeholder="Exemplo: 150"
                        //     value={formik.values.limitInDays}
                        //     onChange={formik.handleChange}
                        //     disabled={isLoading}
                        // />
                        <InputRange
                            name="limitInDays"
                            label="Frequência de Limpeza"
                            min={0}
                            max={180}
                            step={1}
                            value={formik.values.limitInDays}
                            onChange={formik.handleChange}
                        />
                    )}
                    <Buttons>
                        <Button
                            btntheme="primary"
                            type="submit"
                            disabled={!formik.dirty}
                        >
                            <FaCheck /> Salvar
                        </Button>
                    </Buttons>
                </form>
                <section>
                    <div>Coleção na Ludopedia:</div>
                    <ul>
                        {(ludopediaGameList && ludopediaGameList?.colecao?.length > 0) && ludopediaGameList.colecao.map((game: LudopediaGame) => 
                            <li key={game.id_jogo}>
                                <span>
                                    <img
                                        src={game?.thumb}
                                        alt={game?.nm_jogo || "Imagem do jogo"}
                                    />
                                </span>
                                <span>{game.nm_jogo}</span>
                            </li>
                        ) || []}
                    </ul>
                </section>
            </Content>
        </Container>
    );
};

export default Settings;