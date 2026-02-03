// Promotes code recycling and reusability!

import iziToast, { IziToastSettings } from "izitoast";
import "izitoast/dist/css/iziToast.css";


class Notify {
	private settings: IziToastSettings = {
        position: "topRight",
        timeout: 5000,
        transitionIn: "bounceInLeft",
        transitionOut: "fadeOut",
    };

    public info(title: string, message?: string) {
        iziToast.info({
            title: title,
            message: message != null ? String(message) : "",
            ...this.settings,
        });
    }

    public warn(title: string, message?: string) {
        iziToast.warning({
            title: title,
            message: message != null ? String(message) : "",
            ...this.settings,
        });
    }

    public error(title: string, message?: string) {
        iziToast.error({
            title: title,
            message: message != null ? String(message) : "",
            ...this.settings,
        });
    }
}

export const notify = new Notify();
