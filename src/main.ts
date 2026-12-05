import { ViteSSG } from "vite-ssg";
import "virtual:tokens.css";
import "./styles.css";
import App from "./App.vue";
import { routes } from "./routes.ts";

export const createApp = ViteSSG(App, { routes });
