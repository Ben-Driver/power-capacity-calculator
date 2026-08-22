window.Vue = require('vue');

import Calculator from './components/Calculator.vue';

window.Vue.component('Calculator', Calculator);

new Vue({
    el: '#app',
});
