import { useEffect, useState } from 'react';
import React from 'react';
import { IFileFor4_5Card, IVersionedFileFor4_5Card, CardsFileExplorerAndPreviewFor4_5_Api } from './CardsFileExplorerAndPreviewFor4_5_Api';

// Получить основную информацию для карточки/секции типа карточки/

// В данном случае айдишник на таблицу списка файлов карточек
// var res = (await (await fetch("https://saco90-clone2.samspace.ru/DocsvisionWebClient/api/v1/cards/4F41828E-6F6F-4FF7-B161-BEF60B7342CB/B3CD26B1-1807-4A98-90DA-7969244F4E4E/291807F7-941E-4484-BE49-AA8F5D2E024B")).json()).data.fields.find(f => f.alias == "FilesID").value
// '31b0daf2-42af-4c84-b639-de0f1dd9e937'

// Дерево версий для файлов из списка файлов карточек
// var res = (await (await fetch("https://saco90-clone2.samspace.ru/DocsvisionWebClient/api/v1/cards/31b0daf2-42af-4c84-b639-de0f1dd9e937/E962AC85-0F53-4439-A1CD-171E46C3EF91")).json()).data;

// Конкретные файлы из дерева версий (их уже можно скачать через апи) (тут нужно выбрать последнюю, где Version максимальный)
// var res = (await (await fetch("https://saco90-clone2.samspace.ru/DocsvisionWebClient/api/v1/cards/2B82722A-0805-4B39-8FD0-0471DE4F734E/F831372E-8A76-4ABC-AF15-D86DC5FFBE12")).json()).data;

// Скачать файл
// var url = urlStore.urlsMap.FileDownload + `?fileId=A038E1A2-DD08-4AB0-A24C-E38CF6A4CFA6` // айди конкретной версии файла
// window.requestManager.services.fileDownload.download(url)

declare global {
    interface Window {
        requestManager?: {
            services?: {
                fileDownload?: {
                    download: (url: string) => void;
                };
                cardId?: string;
                urlStore?: {
                    urlsMap?: Record<string, string>;
                };
                urlResolver?: {
                    siteUrl?: string;
                };
            };
        };
    }
}

interface CardsFileExplorerAndPreviewFor4_5_Props {
    // Имя контрола на разметке, в который будет встроен предпросмотрщик файла
    previewContainerName?: string;
}

// Предпросмотр файла: pdf-поток скачивается, открывается через PdfJSViewer во встроенном iframe.
// Вёрстка повторяет проверенный preview.js, но iframe встраивается в контейнер контрола,
// поэтому предпросмотрщик занимает его размеры.
// Если файл не удалось скачать, он не является PDF или встроенный вьюер не смог его отобразить,
// в контейнере показывается сообщение "Просмотр недоступен".
const FilePreview = ({
    file,
    containerName
}: {
    file: IFileFor4_5Card | null;
    containerName: string;
}) => {
    const [container, setContainer] = useState<HTMLElement | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    // Ищем элемент контрола-контейнера, указанного в параметрах контрола
    useEffect(() => {
        if (!containerName) {
            setContainer(null);
            return;
        }

        let pollingInterval: ReturnType<typeof setInterval> | null = null;

        const findContainer = (): boolean => {
            const element = document.querySelector(`[data-control-name="${containerName}"]`)
                || document.querySelector(`#${containerName}`);

            if (element) {
                setContainer(element as HTMLElement);
                return true;
            }

            return false;
        };

        if (!findContainer()) {
            pollingInterval = setInterval(() => {
                if (findContainer() && pollingInterval) {
                    clearInterval(pollingInterval);
                    pollingInterval = null;
                }
            }, 100);
        }

        return () => {
            if (pollingInterval) {
                clearInterval(pollingInterval);
            }
        };
    }, [containerName]);

    // Загружаем pdf-поток файла и встраиваем PdfJSViewer в контейнер
    useEffect(() => {
        if (!file || !container) {
            return;
        }

        let isCancelled = false;
        let blobUrl: string | null = null;
        let iframe: HTMLIFrameElement | null = null;
        let loadTimeout: ReturnType<typeof setTimeout> | null = null;
        let iframeWindow: Window | null = null;
        let onIframeError: ((e: ErrorEvent) => void) | null = null;

        // Показываем в контейнере сообщение о недоступности просмотра
        const showUnavailable = (reason: string) => {
            if (isCancelled) {
                return;
            }

            console.warn(`[CardsFileExplorerAndPreviewFor4_5] ${CardsFileExplorerAndPreviewFor4_5_Api.PREVIEW_UNAVAILABLE_MESSAGE}: ${reason}`);

            setErrorMessage(reason);

            container.innerHTML = "";
            container.appendChild(CardsFileExplorerAndPreviewFor4_5_Api.createUnavailableMessage());
        };

        const clearLoadTimeout = () => {
            if (loadTimeout) {
                clearTimeout(loadTimeout);
                loadTimeout = null;
            }
        };

        const showPreview = async () => {
            setIsLoading(true);
            setErrorMessage(null);

            try {
                const siteUrl = CardsFileExplorerAndPreviewFor4_5_Api.getSiteUrl();

                if (!siteUrl) {
                    showUnavailable("не удалось получить адрес веб-клиента (urlResolver.siteUrl)");
                    return;
                }

                const cardId = window.requestManager?.services?.cardId;
                const downloadPdfUrl = `${siteUrl}/FilePreview/DownloadPdf?fileId=${encodeURIComponent(file.fileId)}`
                    + (cardId ? `&cardId=${encodeURIComponent(cardId)}` : "");

                const response = await fetch(downloadPdfUrl);

                if (isCancelled) {
                    return;
                }

                if (!response.ok) {
                    showUnavailable(`сервер вернул ошибку ${response.status} при получении файла`);
                    return;
                }

                const blob = await response.blob();

                if (isCancelled) {
                    return;
                }

                if (!await CardsFileExplorerAndPreviewFor4_5_Api.isPdfBlob(blob)) {
                    showUnavailable("файл не удалось преобразовать в PDF для просмотра");
                    return;
                }

                blobUrl = URL.createObjectURL(blob);

                iframe = document.createElement("iframe");
                iframe.src = `${siteUrl}/Content/Libs/PdfJSViewer/web/viewer.html?file=${encodeURIComponent(blobUrl)}`;
                iframe.style.cssText = "width: 100%; height: 100%; border: 0; display: block;";

                // Вьюер не загрузился (нет доступа к viewer.html, сеть и т.п.)
                iframe.onerror = () => showUnavailable("не удалось загрузить встроенный просмотрщик PDF");

                // Вьюер загрузился, но не смог отобразить файл (битый PDF, ошибка pdf.js и т.п.)
                iframe.onload = () => {
                    if (isCancelled || !iframe) {
                        return;
                    }

                    clearLoadTimeout();

                    try {
                        iframeWindow = iframe.contentWindow;

                        onIframeError = (e: ErrorEvent) => {
                            showUnavailable(`встроенный просмотрщик не смог отобразить файл: ${e.message || "ошибка pdf.js"}`);
                        };

                        iframeWindow?.addEventListener("error", onIframeError);
                    } catch (err) {
                        // Нет доступа к содержимому iframe — полагаемся на таймаут и onerror
                        console.warn('[CardsFileExplorerAndPreviewFor4_5] Нет доступа к содержимому iframe предпросмотра:', err);
                    }
                };

                // Вьюер не сообщил о загрузке за отведённое время
                loadTimeout = setTimeout(() => {
                    showUnavailable("встроенный просмотрщик не загрузился за отведённое время");
                }, CardsFileExplorerAndPreviewFor4_5_Api.PREVIEW_LOAD_TIMEOUT_MS);

                container.innerHTML = "";
                container.appendChild(iframe);
            } catch (err) {
                showUnavailable((err as Error).message || String(err));
            } finally {
                if (!isCancelled) {
                    setIsLoading(false);
                }
            }
        };

        showPreview();

        return () => {
            isCancelled = true;

            clearLoadTimeout();

            if (iframeWindow && onIframeError) {
                iframeWindow.removeEventListener("error", onIframeError);
            }

            if (iframe) {
                iframe.onload = null;
                iframe.onerror = null;
                iframe.remove();
            }

            if (blobUrl) {
                URL.revokeObjectURL(blobUrl);
            }
        };
    }, [file, container]);

    if (!containerName) {
        return (
            <div className={`${CardsFileExplorerAndPreviewFor4_5_Api.CSS_PREFIX}-preview-message`}>
                Не задан контрол для предпросмотра файлов (свойство PreviewContainerName)
            </div>
        );
    }

    if (!container) {
        return (
            <div className={`${CardsFileExplorerAndPreviewFor4_5_Api.CSS_PREFIX}-preview-message`}>
                Контрол предпросмотра "{containerName}" не найден на разметке
            </div>
        );
    }

    if (errorMessage) {
        return (
            <div className={`${CardsFileExplorerAndPreviewFor4_5_Api.CSS_PREFIX}-preview-message ${CardsFileExplorerAndPreviewFor4_5_Api.CSS_PREFIX}-preview-message_error`}>
                Не удалось открыть предпросмотр файла: {errorMessage}
            </div>
        );
    }

    if (isLoading) {
        return (
            <div className={`${CardsFileExplorerAndPreviewFor4_5_Api.CSS_PREFIX}-preview-message`}>
                Загрузка предпросмотра...
            </div>
        );
    }

    return null;
};

export const CardsFileExplorerAndPreviewFor4_5 = ({
    previewContainerName = ""
}: CardsFileExplorerAndPreviewFor4_5_Props) => {
    const [files, setFiles] = useState<IVersionedFileFor4_5Card[]>([]);
    // Файл, который сейчас показан в предпросмотрщике
    const [previewFile, setPreviewFile] = useState<IFileFor4_5Card | null>(null);
    // Имя файла, у которого открыт дропдаун с историей версий
    const [openedVersionsFileName, setOpenedVersionsFileName] = useState<string | null>(null);

    useEffect(() => {
        let isCancelled = false;
        let pollingInterval: ReturnType<typeof setInterval> | null = null;

        const loadFiles = async () => {
            const services = window.requestManager?.services;
            const fileDownloadService = services?.fileDownload;
            const cardId = services?.cardId;

            const logo = document.querySelector("#company-logo");

            if (logo) {
                logo.textContent = "Внутренний документ";
            }

            if (!fileDownloadService || !cardId) {
                const msg = "Невозможно получить сервисы fileDowload и cardId, без них не получится отобразить файлы карточки";
                console.error(`[CardsFileExplorerAndPreviewFor4_5] ${msg}`);
                throw new Error(msg);
            }

            const loadedFiles = await CardsFileExplorerAndPreviewFor4_5_Api.getFiles(CardsFileExplorerAndPreviewFor4_5_Api.getSiteUrl(), cardId);

            if (!isCancelled) {
                setFiles(loadedFiles);
            }
        };

        // Ждём, пока в сервисах веб-клиента появятся fileDownload и cardId
        const findServices = (): boolean => {
            const services = window.requestManager?.services;

            return !!(services?.fileDownload && services?.cardId);
        };

        const startLoadFiles = () => {
            loadFiles().catch(err => {
                if (!isCancelled) {
                    console.error('[CardsFileExplorerAndPreviewFor4_5] Ошибка при получении списка файлов:', err);
                }
            });
        };

        if (findServices()) {
            startLoadFiles();
        } else {
            pollingInterval = setInterval(() => {
                if (findServices() && pollingInterval) {
                    clearInterval(pollingInterval);
                    pollingInterval = null;

                    if (!isCancelled) {
                        startLoadFiles();
                    }
                }
            }, 100);
        }

        return () => {
            isCancelled = true;

            if (pollingInterval) {
                clearInterval(pollingInterval);
                pollingInterval = null;
            }
        };
    }, []);

    // Закрываем дропдаун по клику вне контрола
    useEffect(() => {
        if (!openedVersionsFileName) {
            return;
        }

        const onDocumentMouseDown = (e: MouseEvent) => {
            const target = e.target as HTMLElement | null;

            if (!target?.closest(`.${CardsFileExplorerAndPreviewFor4_5_Api.CSS_PREFIX}-versions`)) {
                setOpenedVersionsFileName(null);
            }
        };

        document.addEventListener("mousedown", onDocumentMouseDown);

        return () => {
            document.removeEventListener("mousedown", onDocumentMouseDown);
        };
    }, [openedVersionsFileName]);

    const downloadFile = (file: IFileFor4_5Card) => {
        CardsFileExplorerAndPreviewFor4_5_Api.downloadFile(file);
    };

    const toggleVersions = (fileName: string) => {
        setOpenedVersionsFileName(current => current === fileName ? null : fileName);
    };

    const openPreview = (file: IFileFor4_5Card) => {
        setOpenedVersionsFileName(null);
        setPreviewFile(file);
    };

    return (
        <div className={`${CardsFileExplorerAndPreviewFor4_5_Api.CSS_PREFIX}-root dv-control system-block block-with-border block-with-shadow system-panel system-block no-collapsible`}>
            <div>
                <div className="system-disclosure-body items alignment-left system-disclosure-body__expanded" style={{ textAlign: 'left' }}>
                    <div className="dv-control system-filelist view-mode">
                        <div className="file-control-container">
                            <div className="title-container" style={{ pointerEvents: 'none' }}>
                                <div className="disclosure-helper disclosure-helper__expanded" style={{ pointerEvents: 'none' }}>
                                    <span className="title" style={{ pointerEvents: 'none' }}>Файлы</span>
                                </div>
                            </div>
                            <div className="system-disclosure-body system-disclosure-body__expanded">
                                <div className={`${CardsFileExplorerAndPreviewFor4_5_Api.CSS_PREFIX}-file-table`}>
                                    {files.map(file => {
                                        const lastVersion = file.versions[0];
                                        const isVersionsOpened = openedVersionsFileName === file.fileName;
                                        const isPreviewed = !!previewFile && previewFile.fileId === lastVersion.fileId;

                                        return (
                                            <div className={`${CardsFileExplorerAndPreviewFor4_5_Api.CSS_PREFIX}-file-row`} key={file.fileName}>
                                                <div
                                                    className={`${CardsFileExplorerAndPreviewFor4_5_Api.CSS_PREFIX}-file-row-main${isPreviewed ? ` ${CardsFileExplorerAndPreviewFor4_5_Api.CSS_PREFIX}-file-row-main_selected` : ""}`}
                                                    onClick={() => openPreview(lastVersion)}>
                                                    <div className={`${CardsFileExplorerAndPreviewFor4_5_Api.CSS_PREFIX}-file-icon-cell`}>
                                                        <div className={`${CardsFileExplorerAndPreviewFor4_5_Api.CSS_PREFIX}-file-icon`}>
                                                            {(file.fileName.split(".").pop() || "").toUpperCase()}
                                                        </div>
                                                    </div>
                                                    <div className={`${CardsFileExplorerAndPreviewFor4_5_Api.CSS_PREFIX}-file-name-cell`}>
                                                        <span className={`${CardsFileExplorerAndPreviewFor4_5_Api.CSS_PREFIX}-file-name`} title={file.fileName}>{file.fileName}</span>
                                                    </div>
                                                    <div className={`${CardsFileExplorerAndPreviewFor4_5_Api.CSS_PREFIX}-file-version-cell`}>
                                                        <span className={`${CardsFileExplorerAndPreviewFor4_5_Api.CSS_PREFIX}-file-version`}>в. {lastVersion.fileVersion}</span>
                                                    </div>
                                                    <div className={`${CardsFileExplorerAndPreviewFor4_5_Api.CSS_PREFIX}-file-actions-cell`}>
                                                        {file.versions.length > 1 && (
                                                            <button
                                                                type="button"
                                                                className={`${CardsFileExplorerAndPreviewFor4_5_Api.CSS_PREFIX}-versions-toggle${isVersionsOpened ? ` ${CardsFileExplorerAndPreviewFor4_5_Api.CSS_PREFIX}-versions-toggle_opened` : ""}`}
                                                                title="История версий"
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    toggleVersions(file.fileName);
                                                                }}>
                                                                {file.versions.length}
                                                                <span className={`${CardsFileExplorerAndPreviewFor4_5_Api.CSS_PREFIX}-versions-toggle-arrow`} />
                                                            </button>
                                                        )}
                                                        <button
                                                            type="button"
                                                            className={`${CardsFileExplorerAndPreviewFor4_5_Api.CSS_PREFIX}-download-button`}
                                                            title="Скачать файл"
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                downloadFile(lastVersion);
                                                            }}>
                                                            Скачать
                                                        </button>
                                                    </div>
                                                </div>
                                                {isVersionsOpened && (
                                                    <div className={`${CardsFileExplorerAndPreviewFor4_5_Api.CSS_PREFIX}-versions`}>
                                                        {file.versions.map(version => {
                                                            const isVersionPreviewed = !!previewFile && previewFile.fileId === version.fileId;

                                                            return (
                                                                <div
                                                                    className={`${CardsFileExplorerAndPreviewFor4_5_Api.CSS_PREFIX}-versions-item${isVersionPreviewed ? ` ${CardsFileExplorerAndPreviewFor4_5_Api.CSS_PREFIX}-versions-item_selected` : ""}`}
                                                                    key={version.fileId}
                                                                    onClick={() => openPreview(version)}>
                                                                    <span className={`${CardsFileExplorerAndPreviewFor4_5_Api.CSS_PREFIX}-versions-item-version`}>в. {version.fileVersion}</span>
                                                                    <button
                                                                        type="button"
                                                                        className={`${CardsFileExplorerAndPreviewFor4_5_Api.CSS_PREFIX}-download-button`}
                                                                        title="Скачать версию"
                                                                        onClick={(e) => {
                                                                            e.stopPropagation();
                                                                            downloadFile(version);
                                                                        }}>
                                                                        Скачать
                                                                    </button>
                                                                </div>
                                                            );
                                                        })}
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <FilePreview
                file={previewFile}
                containerName={previewContainerName} />
        </div>
    );
};
