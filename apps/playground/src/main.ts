import { createApp } from "vue";

import App from "./App.vue";
import "./style.css";
import { setupMonaco } from "./lib/monaco";

setupMonaco();
createApp(App).mount("#app");
