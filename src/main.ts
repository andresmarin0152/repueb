import { config } from '@fortawesome/fontawesome-svg-core'
import { createApp } from 'vue'
import App from './app/App.vue'
import { router } from './app/router'
import './assets/main.css'

config.autoAddCss = false
const app = createApp(App).use(router)
const mount = () => app.mount('#app')
router.isReady().then(mount, mount)
