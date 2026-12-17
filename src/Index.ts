import { extensionManager } from "@docsvision/webclient/System/ExtensionManager";
import { CardsFileExplorerAndPreviewFor4_5_Control } from "./CardsFileExplorerAndPreviewFor4_5_DVControl";


// Главная входная точка всего расширения
// Данный файл должен импортировать прямо или косвенно все остальные файлы, 
// чтобы rollup смог собрать их все в один бандл.

// Регистрация расширения позволяет корректно установить все
// обработчики событий, сервисы и прочие сущности web-приложения.
extensionManager.registerExtension({
    name: "CardsFileExplorerAndPreviewFor4_5(skz)",
    version: "1.0",

    // Регистрируемые скрипты
    // globalEventHandlers: [ FeatureHandlers ],

    // Регистрируемые сервисы
    // layoutServices: [ 
    //     Service.fromFactory($Feature, (services: $RequestManager) => new FeatureService(services))
    // ],

    controls: [
        { controlTypeName: "CardsFileExplorerAndPreviewFor4_5", constructor: CardsFileExplorerAndPreviewFor4_5_Control }
    ]
})