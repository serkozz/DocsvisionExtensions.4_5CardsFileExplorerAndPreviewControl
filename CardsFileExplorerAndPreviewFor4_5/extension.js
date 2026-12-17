define(['@docsvision/webclient/System/ExtensionManager', 'tslib', '@docsvision/webclient/System/BaseControl', '@docsvision/webclient/System/ControlImpl', '@docsvision/webclient/System/Readonly', 'react'], (function (ExtensionManager, tslib, BaseControl, ControlImpl, Readonly, React) { 'use strict';

    function _interopDefaultLegacy (e) { return e && typeof e === 'object' && 'default' in e ? e : { 'default': e }; }

    var React__default = /*#__PURE__*/_interopDefaultLegacy(React);

    // Вся работа с API веб-клиента и вспомогательная логика контрола CardsFileExplorerAndPreviewFor4_5.
    var CardsFileExplorerAndPreviewFor4_5_Api = /** @class */ (function () {
        function CardsFileExplorerAndPreviewFor4_5_Api() {
        }
        // Адрес веб-клиента берётся из сервисов веб-клиента
        CardsFileExplorerAndPreviewFor4_5_Api.getSiteUrl = function () {
            var _a, _b, _c;
            return (((_c = (_b = (_a = window.requestManager) === null || _a === void 0 ? void 0 : _a.services) === null || _b === void 0 ? void 0 : _b.urlResolver) === null || _c === void 0 ? void 0 : _c.siteUrl) || "").replace(/\/+$/, "");
        };
        // Скачивание файла через сервис веб-клиента
        CardsFileExplorerAndPreviewFor4_5_Api.downloadFile = function (file) {
            var _a, _b, _c;
            var services = (_a = window.requestManager) === null || _a === void 0 ? void 0 : _a.services;
            var fileDownloadService = services === null || services === void 0 ? void 0 : services.fileDownload;
            var fileDownloadUrl = (_c = (_b = services === null || services === void 0 ? void 0 : services.urlStore) === null || _b === void 0 ? void 0 : _b.urlsMap) === null || _c === void 0 ? void 0 : _c.FileDownload;
            if (!fileDownloadService || !fileDownloadUrl) {
                console.error('[CardsFileExplorerAndPreviewFor4_5] Невозможно скачать файл: не найдены сервис fileDownload или адрес FileDownload');
                return;
            }
            fileDownloadService.download(fileDownloadUrl + "?fileId=" + file.fileId);
        };
        // Список файлов карточки: каждый файл со всеми версиями (последняя версия первая)
        CardsFileExplorerAndPreviewFor4_5_Api.getFiles = function (baseUrl, cardId) {
            return tslib.__awaiter(this, void 0, void 0, function () {
                var filesId, versionedFilesCardIds, files, _i, versionedFilesCardIds_1, versionedFileCard, fileVersions;
                return tslib.__generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, CardsFileExplorerAndPreviewFor4_5_Api.getFilesId(baseUrl, cardId)];
                        case 1:
                            filesId = _a.sent();
                            return [4 /*yield*/, CardsFileExplorerAndPreviewFor4_5_Api.getVersionedFilesTreeId(baseUrl, filesId)];
                        case 2:
                            versionedFilesCardIds = _a.sent();
                            files = [];
                            _i = 0, versionedFilesCardIds_1 = versionedFilesCardIds;
                            _a.label = 3;
                        case 3:
                            if (!(_i < versionedFilesCardIds_1.length)) return [3 /*break*/, 6];
                            versionedFileCard = versionedFilesCardIds_1[_i];
                            return [4 /*yield*/, CardsFileExplorerAndPreviewFor4_5_Api.getFilesForVersionedTreeId(baseUrl, versionedFileCard)];
                        case 4:
                            fileVersions = _a.sent();
                            files.push({
                                fileName: versionedFileCard.fileName,
                                // Последняя версия всегда первая: её показываем в строке, остальные — в дропдауне
                                versions: tslib.__spreadArrays(fileVersions).sort(function (a, b) { return b.fileVersion - a.fileVersion; })
                            });
                            _a.label = 5;
                        case 5:
                            _i++;
                            return [3 /*break*/, 3];
                        case 6: return [2 /*return*/, files];
                    }
                });
            });
        };
        // Проверяем, что скачался именно PDF (сигнатура %PDF в начале файла)
        CardsFileExplorerAndPreviewFor4_5_Api.isPdfBlob = function (blob) {
            return tslib.__awaiter(this, void 0, void 0, function () {
                var signature;
                return tslib.__generator(this, function (_a) {
                    switch (_a.label) {
                        case 0:
                            if (!blob || blob.size === 0) {
                                return [2 /*return*/, false];
                            }
                            return [4 /*yield*/, blob.slice(0, 5).text()];
                        case 1:
                            signature = _a.sent();
                            return [2 /*return*/, signature.startsWith("%PDF")];
                    }
                });
            });
        };
        // Сообщение, которое показывается в контейнере предпросмотра, если файл отобразить не удалось
        CardsFileExplorerAndPreviewFor4_5_Api.createUnavailableMessage = function () {
            var message = document.createElement("div");
            message.className = CardsFileExplorerAndPreviewFor4_5_Api.CSS_PREFIX + "-preview-unavailable";
            message.textContent = CardsFileExplorerAndPreviewFor4_5_Api.PREVIEW_UNAVAILABLE_MESSAGE;
            return message;
        };
        CardsFileExplorerAndPreviewFor4_5_Api.fetchJson = function (url) {
            return tslib.__awaiter(this, void 0, void 0, function () {
                return tslib.__generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, fetch(url)];
                        case 1: return [4 /*yield*/, (_a.sent()).json()];
                        case 2: return [2 /*return*/, (_a.sent()).data];
                    }
                });
            });
        };
        CardsFileExplorerAndPreviewFor4_5_Api.getRowId = function (baseUrl, cardId) {
            return tslib.__awaiter(this, void 0, void 0, function () {
                var card;
                return tslib.__generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, CardsFileExplorerAndPreviewFor4_5_Api.fetchJson(baseUrl + "/api/v1/cards/" + cardId + "/" + CardsFileExplorerAndPreviewFor4_5_Api.FILES_SECTION_ID)];
                        case 1:
                            card = _a.sent();
                            return [2 /*return*/, card.rows[0].id];
                    }
                });
            });
        };
        CardsFileExplorerAndPreviewFor4_5_Api.getFilesId = function (baseUrl, cardId) {
            return tslib.__awaiter(this, void 0, void 0, function () {
                var rowId, card;
                return tslib.__generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, CardsFileExplorerAndPreviewFor4_5_Api.getRowId(baseUrl, cardId)];
                        case 1:
                            rowId = _a.sent();
                            return [4 /*yield*/, CardsFileExplorerAndPreviewFor4_5_Api.fetchJson(baseUrl + "/api/v1/cards/" + cardId + "/" + CardsFileExplorerAndPreviewFor4_5_Api.FILES_SECTION_ID + "/" + rowId)];
                        case 2:
                            card = _a.sent();
                            return [2 /*return*/, card.fields.find(function (f) { return f.alias == "FilesID"; }).value];
                    }
                });
            });
        };
        CardsFileExplorerAndPreviewFor4_5_Api.getVersionedFilesTreeId = function (baseUrl, filesId) {
            return tslib.__awaiter(this, void 0, void 0, function () {
                var card;
                return tslib.__generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, CardsFileExplorerAndPreviewFor4_5_Api.fetchJson(baseUrl + "/api/v1/cards/" + filesId + "/" + CardsFileExplorerAndPreviewFor4_5_Api.VERSIONED_FILES_TREE_SECTION_ID)];
                        case 1:
                            card = _a.sent();
                            return [2 /*return*/, card.rows.map(function (row) {
                                    return {
                                        fileId: row.fields.find(function (f) { return f.alias == "FileID"; }).value,
                                        fileName: row.fields.find(function (f) { return f.alias == "FileName"; }).value
                                    };
                                })];
                    }
                });
            });
        };
        CardsFileExplorerAndPreviewFor4_5_Api.getFilesForVersionedTreeId = function (baseUrl, versionedFile) {
            return tslib.__awaiter(this, void 0, void 0, function () {
                var card;
                return tslib.__generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, CardsFileExplorerAndPreviewFor4_5_Api.fetchJson(baseUrl + "/api/v1/cards/" + versionedFile.fileId + "/" + CardsFileExplorerAndPreviewFor4_5_Api.FILE_VERSIONS_SECTION_ID)];
                        case 1:
                            card = _a.sent();
                            return [2 /*return*/, card.rows.map(function (row) {
                                    return {
                                        fileId: row.fields.find(function (f) { return f.alias == "FileID"; }).value,
                                        fileVersion: row.fields.find(function (f) { return f.alias == "Version"; }).value,
                                        fileName: versionedFile.fileName
                                    };
                                })];
                    }
                });
            });
        };
        // Идентификаторы секций карточки, из которых берутся файлы
        CardsFileExplorerAndPreviewFor4_5_Api.FILES_SECTION_ID = "B3CD26B1-1807-4A98-90DA-7969244F4E4E";
        CardsFileExplorerAndPreviewFor4_5_Api.VERSIONED_FILES_TREE_SECTION_ID = "E962AC85-0F53-4439-A1CD-171E46C3EF91";
        CardsFileExplorerAndPreviewFor4_5_Api.FILE_VERSIONS_SECTION_ID = "F831372E-8A76-4ABC-AF15-D86DC5FFBE12";
        // Префикс css-классов контрола: нужен, чтобы перебивать стандартные стили Docsvision
        CardsFileExplorerAndPreviewFor4_5_Api.CSS_PREFIX = "cfe";
        // Сообщение, которое показывается в контейнере предпросмотра, если файл отобразить не удалось
        CardsFileExplorerAndPreviewFor4_5_Api.PREVIEW_UNAVAILABLE_MESSAGE = "Просмотр недоступен";
        // Сколько ждём загрузку вьюера, прежде чем считать, что он не смог отобразить файл
        CardsFileExplorerAndPreviewFor4_5_Api.PREVIEW_LOAD_TIMEOUT_MS = 15000;
        return CardsFileExplorerAndPreviewFor4_5_Api;
    }());

    // Предпросмотр файла: pdf-поток скачивается, открывается через PdfJSViewer во встроенном iframe.
    // Вёрстка повторяет проверенный preview.js, но iframe встраивается в контейнер контрола,
    // поэтому предпросмотрщик занимает его размеры.
    // Если файл не удалось скачать, он не является PDF или встроенный вьюер не смог его отобразить,
    // в контейнере показывается сообщение "Просмотр недоступен".
    var FilePreview = function (_a) {
        var file = _a.file, containerName = _a.containerName;
        var _b = React.useState(null), container = _b[0], setContainer = _b[1];
        var _c = React.useState(false), isLoading = _c[0], setIsLoading = _c[1];
        var _d = React.useState(null), errorMessage = _d[0], setErrorMessage = _d[1];
        // Ищем элемент контрола-контейнера, указанного в параметрах контрола
        React.useEffect(function () {
            if (!containerName) {
                setContainer(null);
                return;
            }
            var pollingInterval = null;
            var findContainer = function () {
                var element = document.querySelector("[data-control-name=\"" + containerName + "\"]")
                    || document.querySelector("#" + containerName);
                if (element) {
                    setContainer(element);
                    return true;
                }
                return false;
            };
            if (!findContainer()) {
                pollingInterval = setInterval(function () {
                    if (findContainer() && pollingInterval) {
                        clearInterval(pollingInterval);
                        pollingInterval = null;
                    }
                }, 100);
            }
            return function () {
                if (pollingInterval) {
                    clearInterval(pollingInterval);
                }
            };
        }, [containerName]);
        // Загружаем pdf-поток файла и встраиваем PdfJSViewer в контейнер
        React.useEffect(function () {
            if (!file || !container) {
                return;
            }
            var isCancelled = false;
            var blobUrl = null;
            var iframe = null;
            var loadTimeout = null;
            var iframeWindow = null;
            var onIframeError = null;
            // Показываем в контейнере сообщение о недоступности просмотра
            var showUnavailable = function (reason) {
                if (isCancelled) {
                    return;
                }
                console.warn("[CardsFileExplorerAndPreviewFor4_5] " + CardsFileExplorerAndPreviewFor4_5_Api.PREVIEW_UNAVAILABLE_MESSAGE + ": " + reason);
                setErrorMessage(reason);
                container.innerHTML = "";
                container.appendChild(CardsFileExplorerAndPreviewFor4_5_Api.createUnavailableMessage());
            };
            var clearLoadTimeout = function () {
                if (loadTimeout) {
                    clearTimeout(loadTimeout);
                    loadTimeout = null;
                }
            };
            var showPreview = function () { return tslib.__awaiter(void 0, void 0, void 0, function () {
                var siteUrl, cardId, downloadPdfUrl, response, blob, err_1;
                var _a, _b;
                return tslib.__generator(this, function (_c) {
                    switch (_c.label) {
                        case 0:
                            setIsLoading(true);
                            setErrorMessage(null);
                            _c.label = 1;
                        case 1:
                            _c.trys.push([1, 5, 6, 7]);
                            siteUrl = CardsFileExplorerAndPreviewFor4_5_Api.getSiteUrl();
                            if (!siteUrl) {
                                showUnavailable("не удалось получить адрес веб-клиента (urlResolver.siteUrl)");
                                return [2 /*return*/];
                            }
                            cardId = (_b = (_a = window.requestManager) === null || _a === void 0 ? void 0 : _a.services) === null || _b === void 0 ? void 0 : _b.cardId;
                            downloadPdfUrl = siteUrl + "/FilePreview/DownloadPdf?fileId=" + encodeURIComponent(file.fileId)
                                + (cardId ? "&cardId=" + encodeURIComponent(cardId) : "");
                            return [4 /*yield*/, fetch(downloadPdfUrl)];
                        case 2:
                            response = _c.sent();
                            if (isCancelled) {
                                return [2 /*return*/];
                            }
                            if (!response.ok) {
                                showUnavailable("\u0441\u0435\u0440\u0432\u0435\u0440 \u0432\u0435\u0440\u043D\u0443\u043B \u043E\u0448\u0438\u0431\u043A\u0443 " + response.status + " \u043F\u0440\u0438 \u043F\u043E\u043B\u0443\u0447\u0435\u043D\u0438\u0438 \u0444\u0430\u0439\u043B\u0430");
                                return [2 /*return*/];
                            }
                            return [4 /*yield*/, response.blob()];
                        case 3:
                            blob = _c.sent();
                            if (isCancelled) {
                                return [2 /*return*/];
                            }
                            return [4 /*yield*/, CardsFileExplorerAndPreviewFor4_5_Api.isPdfBlob(blob)];
                        case 4:
                            if (!(_c.sent())) {
                                showUnavailable("файл не удалось преобразовать в PDF для просмотра");
                                return [2 /*return*/];
                            }
                            blobUrl = URL.createObjectURL(blob);
                            iframe = document.createElement("iframe");
                            iframe.src = siteUrl + "/Content/Libs/PdfJSViewer/web/viewer.html?file=" + encodeURIComponent(blobUrl);
                            iframe.style.cssText = "width: 100%; height: 100%; border: 0; display: block;";
                            // Вьюер не загрузился (нет доступа к viewer.html, сеть и т.п.)
                            iframe.onerror = function () { return showUnavailable("не удалось загрузить встроенный просмотрщик PDF"); };
                            // Вьюер загрузился, но не смог отобразить файл (битый PDF, ошибка pdf.js и т.п.)
                            iframe.onload = function () {
                                if (isCancelled || !iframe) {
                                    return;
                                }
                                clearLoadTimeout();
                                try {
                                    iframeWindow = iframe.contentWindow;
                                    onIframeError = function (e) {
                                        showUnavailable("\u0432\u0441\u0442\u0440\u043E\u0435\u043D\u043D\u044B\u0439 \u043F\u0440\u043E\u0441\u043C\u043E\u0442\u0440\u0449\u0438\u043A \u043D\u0435 \u0441\u043C\u043E\u0433 \u043E\u0442\u043E\u0431\u0440\u0430\u0437\u0438\u0442\u044C \u0444\u0430\u0439\u043B: " + (e.message || "ошибка pdf.js"));
                                    };
                                    iframeWindow === null || iframeWindow === void 0 ? void 0 : iframeWindow.addEventListener("error", onIframeError);
                                }
                                catch (err) {
                                    // Нет доступа к содержимому iframe — полагаемся на таймаут и onerror
                                    console.warn('[CardsFileExplorerAndPreviewFor4_5] Нет доступа к содержимому iframe предпросмотра:', err);
                                }
                            };
                            // Вьюер не сообщил о загрузке за отведённое время
                            loadTimeout = setTimeout(function () {
                                showUnavailable("встроенный просмотрщик не загрузился за отведённое время");
                            }, CardsFileExplorerAndPreviewFor4_5_Api.PREVIEW_LOAD_TIMEOUT_MS);
                            container.innerHTML = "";
                            container.appendChild(iframe);
                            return [3 /*break*/, 7];
                        case 5:
                            err_1 = _c.sent();
                            showUnavailable(err_1.message || String(err_1));
                            return [3 /*break*/, 7];
                        case 6:
                            if (!isCancelled) {
                                setIsLoading(false);
                            }
                            return [7 /*endfinally*/];
                        case 7: return [2 /*return*/];
                    }
                });
            }); };
            showPreview();
            return function () {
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
            return (React__default["default"].createElement("div", { className: CardsFileExplorerAndPreviewFor4_5_Api.CSS_PREFIX + "-preview-message" }, "\u041D\u0435 \u0437\u0430\u0434\u0430\u043D \u043A\u043E\u043D\u0442\u0440\u043E\u043B \u0434\u043B\u044F \u043F\u0440\u0435\u0434\u043F\u0440\u043E\u0441\u043C\u043E\u0442\u0440\u0430 \u0444\u0430\u0439\u043B\u043E\u0432 (\u0441\u0432\u043E\u0439\u0441\u0442\u0432\u043E PreviewContainerName)"));
        }
        if (!container) {
            return (React__default["default"].createElement("div", { className: CardsFileExplorerAndPreviewFor4_5_Api.CSS_PREFIX + "-preview-message" },
                "\u041A\u043E\u043D\u0442\u0440\u043E\u043B \u043F\u0440\u0435\u0434\u043F\u0440\u043E\u0441\u043C\u043E\u0442\u0440\u0430 \"",
                containerName,
                "\" \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D \u043D\u0430 \u0440\u0430\u0437\u043C\u0435\u0442\u043A\u0435"));
        }
        if (errorMessage) {
            return (React__default["default"].createElement("div", { className: CardsFileExplorerAndPreviewFor4_5_Api.CSS_PREFIX + "-preview-message " + CardsFileExplorerAndPreviewFor4_5_Api.CSS_PREFIX + "-preview-message_error" },
                "\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u043E\u0442\u043A\u0440\u044B\u0442\u044C \u043F\u0440\u0435\u0434\u043F\u0440\u043E\u0441\u043C\u043E\u0442\u0440 \u0444\u0430\u0439\u043B\u0430: ",
                errorMessage));
        }
        if (isLoading) {
            return (React__default["default"].createElement("div", { className: CardsFileExplorerAndPreviewFor4_5_Api.CSS_PREFIX + "-preview-message" }, "\u0417\u0430\u0433\u0440\u0443\u0437\u043A\u0430 \u043F\u0440\u0435\u0434\u043F\u0440\u043E\u0441\u043C\u043E\u0442\u0440\u0430..."));
        }
        return null;
    };
    var CardsFileExplorerAndPreviewFor4_5 = function (_a) {
        var _b = _a.previewContainerName, previewContainerName = _b === void 0 ? "" : _b;
        var _c = React.useState([]), files = _c[0], setFiles = _c[1];
        // Файл, который сейчас показан в предпросмотрщике
        var _d = React.useState(null), previewFile = _d[0], setPreviewFile = _d[1];
        // Имя файла, у которого открыт дропдаун с историей версий
        var _e = React.useState(null), openedVersionsFileName = _e[0], setOpenedVersionsFileName = _e[1];
        React.useEffect(function () {
            var isCancelled = false;
            var pollingInterval = null;
            var loadFiles = function () { return tslib.__awaiter(void 0, void 0, void 0, function () {
                var services, fileDownloadService, cardId, logo, msg, loadedFiles;
                var _a;
                return tslib.__generator(this, function (_b) {
                    switch (_b.label) {
                        case 0:
                            services = (_a = window.requestManager) === null || _a === void 0 ? void 0 : _a.services;
                            fileDownloadService = services === null || services === void 0 ? void 0 : services.fileDownload;
                            cardId = services === null || services === void 0 ? void 0 : services.cardId;
                            logo = document.querySelector("#company-logo");
                            if (logo) {
                                logo.textContent = "Внутренний документ";
                            }
                            if (!fileDownloadService || !cardId) {
                                msg = "Невозможно получить сервисы fileDowload и cardId, без них не получится отобразить файлы карточки";
                                console.error("[CardsFileExplorerAndPreviewFor4_5] " + msg);
                                throw new Error(msg);
                            }
                            return [4 /*yield*/, CardsFileExplorerAndPreviewFor4_5_Api.getFiles(CardsFileExplorerAndPreviewFor4_5_Api.getSiteUrl(), cardId)];
                        case 1:
                            loadedFiles = _b.sent();
                            if (!isCancelled) {
                                setFiles(loadedFiles);
                            }
                            return [2 /*return*/];
                    }
                });
            }); };
            // Ждём, пока в сервисах веб-клиента появятся fileDownload и cardId
            var findServices = function () {
                var _a;
                var services = (_a = window.requestManager) === null || _a === void 0 ? void 0 : _a.services;
                return !!((services === null || services === void 0 ? void 0 : services.fileDownload) && (services === null || services === void 0 ? void 0 : services.cardId));
            };
            var startLoadFiles = function () {
                loadFiles().catch(function (err) {
                    if (!isCancelled) {
                        console.error('[CardsFileExplorerAndPreviewFor4_5] Ошибка при получении списка файлов:', err);
                    }
                });
            };
            if (findServices()) {
                startLoadFiles();
            }
            else {
                pollingInterval = setInterval(function () {
                    if (findServices() && pollingInterval) {
                        clearInterval(pollingInterval);
                        pollingInterval = null;
                        if (!isCancelled) {
                            startLoadFiles();
                        }
                    }
                }, 100);
            }
            return function () {
                isCancelled = true;
                if (pollingInterval) {
                    clearInterval(pollingInterval);
                    pollingInterval = null;
                }
            };
        }, []);
        // Закрываем дропдаун по клику вне контрола
        React.useEffect(function () {
            if (!openedVersionsFileName) {
                return;
            }
            var onDocumentMouseDown = function (e) {
                var target = e.target;
                if (!(target === null || target === void 0 ? void 0 : target.closest("." + CardsFileExplorerAndPreviewFor4_5_Api.CSS_PREFIX + "-versions"))) {
                    setOpenedVersionsFileName(null);
                }
            };
            document.addEventListener("mousedown", onDocumentMouseDown);
            return function () {
                document.removeEventListener("mousedown", onDocumentMouseDown);
            };
        }, [openedVersionsFileName]);
        var downloadFile = function (file) {
            CardsFileExplorerAndPreviewFor4_5_Api.downloadFile(file);
        };
        var toggleVersions = function (fileName) {
            setOpenedVersionsFileName(function (current) { return current === fileName ? null : fileName; });
        };
        var openPreview = function (file) {
            setOpenedVersionsFileName(null);
            setPreviewFile(file);
        };
        return (React__default["default"].createElement("div", { className: CardsFileExplorerAndPreviewFor4_5_Api.CSS_PREFIX + "-root dv-control system-block block-with-border block-with-shadow system-panel system-block no-collapsible" },
            React__default["default"].createElement("div", null,
                React__default["default"].createElement("div", { className: "system-disclosure-body items alignment-left system-disclosure-body__expanded", style: { textAlign: 'left' } },
                    React__default["default"].createElement("div", { className: "dv-control system-filelist view-mode" },
                        React__default["default"].createElement("div", { className: "file-control-container" },
                            React__default["default"].createElement("div", { className: "title-container", style: { pointerEvents: 'none' } },
                                React__default["default"].createElement("div", { className: "disclosure-helper disclosure-helper__expanded", style: { pointerEvents: 'none' } },
                                    React__default["default"].createElement("span", { className: "title", style: { pointerEvents: 'none' } }, "\u0424\u0430\u0439\u043B\u044B"))),
                            React__default["default"].createElement("div", { className: "system-disclosure-body system-disclosure-body__expanded" },
                                React__default["default"].createElement("div", { className: CardsFileExplorerAndPreviewFor4_5_Api.CSS_PREFIX + "-file-table" }, files.map(function (file) {
                                    var lastVersion = file.versions[0];
                                    var isVersionsOpened = openedVersionsFileName === file.fileName;
                                    var isPreviewed = !!previewFile && previewFile.fileId === lastVersion.fileId;
                                    return (React__default["default"].createElement("div", { className: CardsFileExplorerAndPreviewFor4_5_Api.CSS_PREFIX + "-file-row", key: file.fileName },
                                        React__default["default"].createElement("div", { className: CardsFileExplorerAndPreviewFor4_5_Api.CSS_PREFIX + "-file-row-main" + (isPreviewed ? " " + CardsFileExplorerAndPreviewFor4_5_Api.CSS_PREFIX + "-file-row-main_selected" : ""), onClick: function () { return openPreview(lastVersion); } },
                                            React__default["default"].createElement("div", { className: CardsFileExplorerAndPreviewFor4_5_Api.CSS_PREFIX + "-file-icon-cell" },
                                                React__default["default"].createElement("div", { className: CardsFileExplorerAndPreviewFor4_5_Api.CSS_PREFIX + "-file-icon" }, (file.fileName.split(".").pop() || "").toUpperCase())),
                                            React__default["default"].createElement("div", { className: CardsFileExplorerAndPreviewFor4_5_Api.CSS_PREFIX + "-file-name-cell" },
                                                React__default["default"].createElement("span", { className: CardsFileExplorerAndPreviewFor4_5_Api.CSS_PREFIX + "-file-name", title: file.fileName }, file.fileName)),
                                            React__default["default"].createElement("div", { className: CardsFileExplorerAndPreviewFor4_5_Api.CSS_PREFIX + "-file-version-cell" },
                                                React__default["default"].createElement("span", { className: CardsFileExplorerAndPreviewFor4_5_Api.CSS_PREFIX + "-file-version" },
                                                    "\u0432. ",
                                                    lastVersion.fileVersion)),
                                            React__default["default"].createElement("div", { className: CardsFileExplorerAndPreviewFor4_5_Api.CSS_PREFIX + "-file-actions-cell" },
                                                file.versions.length > 1 && (React__default["default"].createElement("button", { type: "button", className: CardsFileExplorerAndPreviewFor4_5_Api.CSS_PREFIX + "-versions-toggle" + (isVersionsOpened ? " " + CardsFileExplorerAndPreviewFor4_5_Api.CSS_PREFIX + "-versions-toggle_opened" : ""), title: "\u0418\u0441\u0442\u043E\u0440\u0438\u044F \u0432\u0435\u0440\u0441\u0438\u0439", onClick: function (e) {
                                                        e.stopPropagation();
                                                        toggleVersions(file.fileName);
                                                    } },
                                                    file.versions.length,
                                                    React__default["default"].createElement("span", { className: CardsFileExplorerAndPreviewFor4_5_Api.CSS_PREFIX + "-versions-toggle-arrow" }))),
                                                React__default["default"].createElement("button", { type: "button", className: CardsFileExplorerAndPreviewFor4_5_Api.CSS_PREFIX + "-download-button", title: "\u0421\u043A\u0430\u0447\u0430\u0442\u044C \u0444\u0430\u0439\u043B", onClick: function (e) {
                                                        e.stopPropagation();
                                                        downloadFile(lastVersion);
                                                    } }, "\u0421\u043A\u0430\u0447\u0430\u0442\u044C"))),
                                        isVersionsOpened && (React__default["default"].createElement("div", { className: CardsFileExplorerAndPreviewFor4_5_Api.CSS_PREFIX + "-versions" }, file.versions.map(function (version) {
                                            var isVersionPreviewed = !!previewFile && previewFile.fileId === version.fileId;
                                            return (React__default["default"].createElement("div", { className: CardsFileExplorerAndPreviewFor4_5_Api.CSS_PREFIX + "-versions-item" + (isVersionPreviewed ? " " + CardsFileExplorerAndPreviewFor4_5_Api.CSS_PREFIX + "-versions-item_selected" : ""), key: version.fileId, onClick: function () { return openPreview(version); } },
                                                React__default["default"].createElement("span", { className: CardsFileExplorerAndPreviewFor4_5_Api.CSS_PREFIX + "-versions-item-version" },
                                                    "\u0432. ",
                                                    version.fileVersion),
                                                React__default["default"].createElement("button", { type: "button", className: CardsFileExplorerAndPreviewFor4_5_Api.CSS_PREFIX + "-download-button", title: "\u0421\u043A\u0430\u0447\u0430\u0442\u044C \u0432\u0435\u0440\u0441\u0438\u044E", onClick: function (e) {
                                                        e.stopPropagation();
                                                        downloadFile(version);
                                                    } }, "\u0421\u043A\u0430\u0447\u0430\u0442\u044C")));
                                        })))));
                                }))))))),
            React__default["default"].createElement(FilePreview, { file: previewFile, containerName: previewContainerName })));
    };

    var CardsFileExplorerAndPreviewFor4_5_ControlParams = /** @class */ (function (_super) {
        tslib.__extends(CardsFileExplorerAndPreviewFor4_5_ControlParams, _super);
        function CardsFileExplorerAndPreviewFor4_5_ControlParams() {
            return _super !== null && _super.apply(this, arguments) || this;
        }
        tslib.__decorate([
            Readonly.r
        ], CardsFileExplorerAndPreviewFor4_5_ControlParams.prototype, "previewContainerName", void 0);
        return CardsFileExplorerAndPreviewFor4_5_ControlParams;
    }(BaseControl.BaseControlParams));
    var CardsFileExplorerAndPreviewFor4_5_Control = /** @class */ (function (_super) {
        tslib.__extends(CardsFileExplorerAndPreviewFor4_5_Control, _super);
        function CardsFileExplorerAndPreviewFor4_5_Control() {
            return _super !== null && _super.apply(this, arguments) || this;
        }
        CardsFileExplorerAndPreviewFor4_5_Control.prototype.createParams = function () {
            return new CardsFileExplorerAndPreviewFor4_5_ControlParams();
        };
        CardsFileExplorerAndPreviewFor4_5_Control.prototype.createImpl = function () {
            return new ControlImpl.ControlImpl(this.props, this.state, this.renderControl.bind(this));
        };
        CardsFileExplorerAndPreviewFor4_5_Control.prototype.renderControl = function () {
            return (React__default["default"].createElement(CardsFileExplorerAndPreviewFor4_5, { previewContainerName: this.state.previewContainerName }));
        };
        return CardsFileExplorerAndPreviewFor4_5_Control;
    }(BaseControl.BaseControl));

    // Главная входная точка всего расширения
    // Данный файл должен импортировать прямо или косвенно все остальные файлы, 
    // чтобы rollup смог собрать их все в один бандл.
    // Регистрация расширения позволяет корректно установить все
    // обработчики событий, сервисы и прочие сущности web-приложения.
    ExtensionManager.extensionManager.registerExtension({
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
    });

}));
//# sourceMappingURL=extension.js.map
