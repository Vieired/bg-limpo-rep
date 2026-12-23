import { useCallback, useMemo, useState } from "react";
import { MdCleaningServices } from "react-icons/md";
import { FaPen, FaTrash } from "react-icons/fa";
import { toast } from "react-toastify";
import Skeleton from "react-loading-skeleton";
import {
    getDateByDaysIncrement,
    getDiffDays,
    getTimeLabelSinceLastCleaning
} from "@/shared/helpers/dates";
import type { Game } from "@/shared/models/Games";
import { gameService } from "@/shared/services/gameService";
import { useCleaningMethods } from "@/contexts/cleaningMethodsContext";
import { Container, CardSpinner } from "./styles";

interface ICard {
    game: Game;
    activeEdition: boolean;
    limitInDays: number;
    screenWidth: number;
    setGameEditing: (game: Game) => void;
    toggleModalCleaning: () => void;
    toggleModal: () => void;
    refreshList: () => void;
}

const Card: React.FC<ICard> = ({
    game,
    activeEdition,
    limitInDays,
    screenWidth,
    setGameEditing,
    toggleModalCleaning,
    toggleModal,
    refreshList,
}) => {
    
    const { isLoading, cleaningMethods } = useCleaningMethods();

    const today: string = new Date().toISOString().split("T")[0];
    const [ isEraseLoading, setIsEraseLoading ] = useState<boolean>(false);

    const isLimitExpired = (startDate: string): boolean => {
        const diff = getDiffDays(startDate, today);
        return diff >= limitInDays;
    }

    const getCleaningExpirationPercentage = useCallback((startDate: string): number => {
        const diff = getDiffDays(startDate, today);
        if (diff >= limitInDays) return 100;
        if (diff <= 0) return 0;
        return (100 * diff) / limitInDays;
    }, [limitInDays, today])

    const cleaningExpirationPercentage = useMemo(() => {
        return getCleaningExpirationPercentage(game.cleaning_date)
    }, [game.cleaning_date, getCleaningExpirationPercentage]);

    const randomImage = useMemo(() => {
        // const seed = new Date().getMilliseconds();
        return `https://picsum.photos/100`;
        // return `https://picsum.photos/seed/{${seed}}/picsum/100`;
    }, []);

    const handleCleaningClick = (game: Game) => {
        setGameEditing(game);
        toggleModalCleaning();
    }

    const handleEditClick = (game: Game) => {
        setGameEditing(game);
        toggleModal();
    }

    const handleEraseClick = (game: Game) => {
        if (!game || !game.id) return;

        const isAgree = window.confirm(`Tem certeza que deseja remover o jogo ${game.name}?`);

        if (!isAgree) return;
        
        setIsEraseLoading(true);

        gameService.deleteGame(game.id)
            .then(() => {
                toast.success(`Jogo ${game.name} removido com sucesso?`);
                refreshList()
            })
            .finally(() => setTimeout(() => setIsEraseLoading(false), 4000));
    }

    return (
        <Container
            // className={isLimitExpired(game.cleaning_date) ? "pending-maintenance" : ""}
            percentage={cleaningExpirationPercentage}
            $active={game?.isActive}
        >
            <span>
                <span>
                    <img
                        src={game?.photoUrl || randomImage}
                        alt={game?.name || "Imagem do jogo"}
                    />
                </span>
                {!isLoading && 
                    !!cleaningMethods &&
                    cleaningMethods?.length > 0 &&
                    !!game?.cleaning_methods &&
                    game.cleaning_methods?.length > 0 &&
                    cleaningMethods.filter(x => game.cleaning_methods?.some(y => x.enum === y)).some(k => !!k?.photo) // se pelo menos um tem foto
                && (
                    <ul>
                        {game.cleaning_methods
                            .slice(0, game.cleaning_methods.length <= 4 ? 4 : 3)
                            .map(cleaningMethodEnum => {
                                const cleaningMethod = cleaningMethods.find(x => x.enum === cleaningMethodEnum);
                                if (!cleaningMethod) return null;
                                const { name, photo, description } = cleaningMethod;
                                return (
                                    photo && (
                                        <li key={name} title={name || ""}>
                                            {<img src={photo} alt={description ||  "Imagem sem descrição"} />}
                                        </li>
                                    )
                                )
                            })
                        }
                        {game.cleaning_methods?.length > 4 && (
                            <li
                                style={{width: 20, height: 20, alignContent: "center"}}
                                title="E mais..."
                            >...</li>
                        )}
                    </ul>
                )}
                {isLoading && (
                    <div title="Métodos de limpeza">
                        <Skeleton
                            width={screenWidth > 768 ? 20 : 100}
                            height={screenWidth > 768 ? 100 : 20}
                            baseColor="#00000017"
                            highlightColor="#00000047"
                        />
                    </div>
                )}
            </span>
            <span>
                <h3>
                    {`${game?.name || "N/A"}${!game?.isActive ? " (Desativado)" : ""}`}
                </h3>
                <div>
                    <p>{ getTimeLabelSinceLastCleaning(game.cleaning_date, today) }</p>
                </div>
                <div>
                    <small>
                        {`Última limpeza: ${game?.cleaning_date
                            ? new Date(game.cleaning_date).toLocaleDateString(
                                'pt-BR',
                                {timeZone:"UTC",dateStyle:'short'}
                            )
                            : "N/A"
                        }`}
                    </small>
                    {!isLimitExpired(game.cleaning_date) && (
                        <small>{`Próxima limpeza: ${
                                new Date(getDateByDaysIncrement(game.cleaning_date, limitInDays)).toLocaleDateString(
                                    'pt-BR',
                                    {timeZone:"UTC",dateStyle:'short'}
                                )}`
                            }
                        </small>
                    )}
                </div>
            </span>
            <span>
                {isLimitExpired(game.cleaning_date) && (
                    <button
                        type="button"
                        onClick={() => handleCleaningClick(game)}
                        title="Atualizar Limpeza"
                    >
                        <MdCleaningServices />
                    </button>
                )}
                {activeEdition && (
                    <>
                        <button
                            type="button"
                            onClick={() => handleEditClick(game)}
                            title="Editar Jogo"
                        >
                            <FaPen />
                        </button>
                        <button
                            type="button"
                            onClick={() => handleEraseClick(game)}
                            title="Remover Jogo"
                        >
                            <FaTrash />
                        </button>
                    </>
                )}
            </span>
            { isEraseLoading && <CardSpinner /> }
        </Container>
    )
}

export default Card;