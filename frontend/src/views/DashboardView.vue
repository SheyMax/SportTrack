<template>
  <div v-if="user">
    <h2>Welcome, {{ user.name }}</h2>
    <div class="card">
      <p><strong>Role:</strong> {{ user.role }}</p>
      <p><strong>Email:</strong> {{ user.email }}</p>
    </div>
    <p>Use the navigation bar above to manage or view schedules, task submissions, and grading.</p>
  </div>
</template>

<script>
export default {
  data() {
    return {
      user: JSON.parse(localStorage.getItem('sporttrack_user'))
    };
  },
  mounted() {
    if (!this.user) {
      this.$router.push('/login');
    }
  }
};
</script>