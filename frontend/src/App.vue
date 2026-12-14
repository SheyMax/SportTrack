<template>
  <div>
    <nav class="navbar" v-if="user">
      <div>
        <strong>SportTrack</strong> &nbsp;|&nbsp;
        <router-link to="/dashboard">Dashboard</router-link>
        <router-link to="/schedule">Schedule</router-link>
        <router-link to="/tactical">Tactical Sheets</router-link>
        <router-link to="/submissions">Submissions &amp; Grading</router-link>
      </div>
      <div>
        <span>{{ user.name }} ({{ user.role }})</span> &nbsp;
        <button class="secondary" @click="clickLogout">Logout</button>
      </div>
    </nav>

    <main class="container">
      <router-view @login-success="syncUser" />
    </main>
  </div>
</template>

<script>
export default {
  data() {
    return {
      user: JSON.parse(localStorage.getItem('sporttrack_user'))
    };
  },
  methods: {
    syncUser() {
      this.user = JSON.parse(localStorage.getItem('sporttrack_user'));
    },
    async clickLogout() {
      if (!confirm('Confirm logout?')) return;
      await fetch('http://localhost:3000/api/auth/logout', { method: 'POST' });
      localStorage.removeItem('sporttrack_user');
      this.user = null;
      this.$router.push('/login');
    }
  },
  watch: {
    $route() {
      this.syncUser();
    }
  }
};
</script>