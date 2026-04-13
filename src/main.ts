import { createSSRApp } from "vue";
import { createPinia } from 'pinia'; // 引入超级大脑
import App from "./App.vue";

export function createApp() {
  const app = createSSRApp(App);
  const pinia = createPinia(); // 实例化大脑
  
  app.use(pinia); // 告诉程序使用它
  
  return {
    app,
  };
}