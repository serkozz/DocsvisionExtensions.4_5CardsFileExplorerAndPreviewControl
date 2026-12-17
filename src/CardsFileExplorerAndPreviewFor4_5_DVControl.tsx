import { BaseControlParams, BaseControlState, BaseControl } from "@docsvision/webclient/System/BaseControl";
import { ControlImpl } from "@docsvision/webclient/System/ControlImpl";
import { r } from "@docsvision/webclient/System/Readonly";
import { CardsFileExplorerAndPreviewFor4_5 } from "./CardsFileExplorerAndPreviewFor4_5";
import React from "react";

export class CardsFileExplorerAndPreviewFor4_5_ControlParams extends BaseControlParams {
    @r previewContainerName?: string;
}

export interface ICardsFileExplorerAndPreviewFor4_5_ControlState extends CardsFileExplorerAndPreviewFor4_5_ControlParams, BaseControlState {
}

export class CardsFileExplorerAndPreviewFor4_5_Control extends BaseControl<CardsFileExplorerAndPreviewFor4_5_ControlParams, ICardsFileExplorerAndPreviewFor4_5_ControlState> {
    protected createParams() {
        return new CardsFileExplorerAndPreviewFor4_5_ControlParams();
    }

    protected createImpl() {
        return new ControlImpl(this.props, this.state, this.renderControl.bind(this));
    }

    renderControl() {
        return (
            <CardsFileExplorerAndPreviewFor4_5
                previewContainerName= { this.state.previewContainerName } />
        );
    }
}
