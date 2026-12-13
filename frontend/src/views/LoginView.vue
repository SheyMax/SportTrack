<template>
  <div>
    <h2>Login to SportTrack</h2>
    <form @submit.prevent="submitLogin">
      <input v-model="email" type="email" placeholder="Email" required />
      <input v-model="password" type="password" placeholder="Password" required />
      <button type="submit">Login</button>
    </form>
    <p v-if="error" class="error">{{ error }}</p>

    <div class="card">
      <p><strong>Test accounts:</strong></p>
      <p>Admin: admin@sporttrack.com / admin123</p>
      <p>Coach: coach@sporttrack.com / coach123</p>
      <p>Player: player@sporttrack.com / player123</p>
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      email: '',
      password: '',
      error: ''
    };
  },
  methods: {
    async submitLogin() {
      this.error = '';
      try {
        const res = await fetch('http://localhost:3000/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: this.email,
            password: this.password
          })
        });
        const data = await res.json();
        if (!res.ok) {
          this.error = data.error || 'Invalid credentials';
          return;
        }
        localStorage.setItem('sporttrack_user', JSON.stringify(data.user));
        this.$emit('login-success');
        this.$router.push('/dashboard');
      } catch (err) {
        this.error = 'Unable to reach server.';
      }
    }
  }
};
</script>