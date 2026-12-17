// Вся работа с API веб-клиента и вспомогательная логика контрола CardsFileExplorerAndPreviewFor4_5.
// Вынесено в класс со static-членами, чтобы в глобальной области видимости страницы
// не появлялись функции и константы с общими именами (fetchJson, getFiles и т.п.).

export interface IFileFor4_5Card {
    fileName: string;
    fileVersion: number;
    fileId: string;
}

// Файл со всеми его версиями (отсортированы по убыванию номера версии)
export interface IVersionedFileFor4_5Card {
    fileName: string;
    versions: IFileFor4_5Card[];
}

// Файл в дереве версий (карточка файла без конкретной версии)
interface IVersionedFileCardFor4_5Card {
    fileId: string;
    fileName: string;
}

export class CardsFileExplorerAndPreviewFor4_5_Api {
    // Идентификаторы секций карточки, из которых берутся файлы
    private static readonly FILES_SECTION_ID = "B3CD26B1-1807-4A98-90DA-7969244F4E4E";
    private static readonly VERSIONED_FILES_TREE_SECTION_ID = "E962AC85-0F53-4439-A1CD-171E46C3EF91";
    private static readonly FILE_VERSIONS_SECTION_ID = "F831372E-8A76-4ABC-AF15-D86DC5FFBE12";

    // Префикс css-классов контрола: нужен, чтобы перебивать стандартные стили Docsvision
    static readonly CSS_PREFIX = "cfe";

    // Сообщение, которое показывается в контейнере предпросмотра, если файл отобразить не удалось
    static readonly PREVIEW_UNAVAILABLE_MESSAGE = "Просмотр недоступен";

    // Сколько ждём загрузку вьюера, прежде чем считать, что он не смог отобразить файл
    static readonly PREVIEW_LOAD_TIMEOUT_MS = 15000;

    // Адрес веб-клиента берётся из сервисов веб-клиента
    static getSiteUrl(): string {
        return (window.requestManager?.services?.urlResolver?.siteUrl || "").replace(/\/+$/, "");
    }

    // Скачивание файла через сервис веб-клиента
    static downloadFile(file: IFileFor4_5Card): void {
        const services = window.requestManager?.services;
        const fileDownloadService = services?.fileDownload;
        const fileDownloadUrl = services?.urlStore?.urlsMap?.FileDownload;

        if (!fileDownloadService || !fileDownloadUrl) {
            console.error('[CardsFileExplorerAndPreviewFor4_5] Невозможно скачать файл: не найдены сервис fileDownload или адрес FileDownload');
            return;
        }

        fileDownloadService.download(`${fileDownloadUrl}?fileId=${file.fileId}`);
    }

    // Список файлов карточки: каждый файл со всеми версиями (последняя версия первая)
    static async getFiles(baseUrl: string, cardId: string): Promise<IVersionedFileFor4_5Card[]> {
        const filesId = await CardsFileExplorerAndPreviewFor4_5_Api.getFilesId(baseUrl, cardId);
        const versionedFilesCardIds = await CardsFileExplorerAndPreviewFor4_5_Api.getVersionedFilesTreeId(baseUrl, filesId);

        const files: IVersionedFileFor4_5Card[] = [];
        for (const versionedFileCard of versionedFilesCardIds) {
            const fileVersions = await CardsFileExplorerAndPreviewFor4_5_Api.getFilesForVersionedTreeId(baseUrl, versionedFileCard);

            files.push({
                fileName: versionedFileCard.fileName,
                // Последняя версия всегда первая: её показываем в строке, остальные — в дропдауне
                versions: [...fileVersions].sort((a, b) => b.fileVersion - a.fileVersion)
            });
        }

        return files;
    }

    // Проверяем, что скачался именно PDF (сигнатура %PDF в начале файла)
    static async isPdfBlob(blob: Blob): Promise<boolean> {
        if (!blob || blob.size === 0) {
            return false;
        }

        const signature = await blob.slice(0, 5).text();

        return signature.startsWith("%PDF");
    }

    // Сообщение, которое показывается в контейнере предпросмотра, если файл отобразить не удалось
    static createUnavailableMessage(): HTMLElement {
        const message = document.createElement("div");
        message.className = `${CardsFileExplorerAndPreviewFor4_5_Api.CSS_PREFIX}-preview-unavailable`;
        message.textContent = CardsFileExplorerAndPreviewFor4_5_Api.PREVIEW_UNAVAILABLE_MESSAGE;

        return message;
    }

    private static async fetchJson(url: string): Promise<any> {
        return (await (await fetch(url)).json()).data;
    }

    private static async getRowId(baseUrl: string, cardId: string): Promise<string> {
        const card = await CardsFileExplorerAndPreviewFor4_5_Api.fetchJson(`${baseUrl}/api/v1/cards/${cardId}/${CardsFileExplorerAndPreviewFor4_5_Api.FILES_SECTION_ID}`);

        return card.rows[0].id as string;
    }

    private static async getFilesId(baseUrl: string, cardId: string): Promise<string> {
        const rowId = await CardsFileExplorerAndPreviewFor4_5_Api.getRowId(baseUrl, cardId);
        const card = await CardsFileExplorerAndPreviewFor4_5_Api.fetchJson(`${baseUrl}/api/v1/cards/${cardId}/${CardsFileExplorerAndPreviewFor4_5_Api.FILES_SECTION_ID}/${rowId}`);

        return (card.fields as any[]).find(f => f.alias == "FilesID").value as string;
    }

    private static async getVersionedFilesTreeId(baseUrl: string, filesId: string): Promise<IVersionedFileCardFor4_5Card[]> {
        const card = await CardsFileExplorerAndPreviewFor4_5_Api.fetchJson(`${baseUrl}/api/v1/cards/${filesId}/${CardsFileExplorerAndPreviewFor4_5_Api.VERSIONED_FILES_TREE_SECTION_ID}`);

        return (card.rows as any[]).map(row => {
            return {
                fileId: (row.fields as any[]).find(f => f.alias == "FileID").value as string,
                fileName: (row.fields as any[]).find(f => f.alias == "FileName").value as string
            };
        });
    }

    private static async getFilesForVersionedTreeId(baseUrl: string, versionedFile: IVersionedFileCardFor4_5Card): Promise<IFileFor4_5Card[]> {
        const card = await CardsFileExplorerAndPreviewFor4_5_Api.fetchJson(`${baseUrl}/api/v1/cards/${versionedFile.fileId}/${CardsFileExplorerAndPreviewFor4_5_Api.FILE_VERSIONS_SECTION_ID}`);

        return (card.rows as any[]).map(row => {
            return {
                fileId: (row.fields as any[]).find(f => f.alias == "FileID").value as string,
                fileVersion: (row.fields as any[]).find(f => f.alias == "Version").value as number,
                fileName: versionedFile.fileName
            };
        });
    }
}
