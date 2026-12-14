import { createRouter, createWebHistory } from 'vue-router';
import LoginView from '../views/LoginView.vue';
import DashboardView from '../views/DashboardView.vue';
import ScheduleView from '../views/ScheduleView.vue';
import TacticalView from '../views/TacticalView.vue';
import SubmissionView from '../views/SubmissionView.vue';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', redirect: '/login' },
    { path: '/login', component: LoginView },
    { path: '/dashboard', component: DashboardView },
    { path: '/schedule', component: ScheduleView },
    { path: '/tactical', component: TacticalView },
    { path: '/submissions', component: SubmissionView }
  ]
});

export default router;