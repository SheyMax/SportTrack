<template>
  <div>
    <h2>Login to SportTrack</h2>
    <form @submit.prevent="submitLogin">
      <input v-model="email" type="email" placeholder="Email" required />
      <input v-model="password" type="password" placeholder="Password" required />
      <button type="submit">Login</button>
    </form>
    <p v-if="error" class="error">{{ error }}</p>

    <div class="card" style="margin-top: 16px;">
      <h3>Forgot Password?</h3>
      <button class="secondary" type="button" @click="showReset = !showReset">
        {{ showReset ? 'Hide Reset Form' : 'Reset Password' }}
      </button>

      <form v-if="showReset" @submit.prevent="submitReset" style="margin-top: 12px;">
        <input v-model="resetForm.email" type="email" placeholder="Account email" required />
        <input v-model="resetForm.newPassword" type="password" placeholder="New password" required />
        <button type="submit">Confirm Reset</button>
      </form>
      <p v-if="resetMessage" class="success">{{ resetMessage }}</p>
      <p v-if="resetError" class="error">{{ resetError }}</p>
    </div>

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
      error: '',
      showReset: false,
      resetForm: { email: '', newPassword: '' },
      resetMessage: '',
      resetError: ''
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
    },
    async submitReset() {
      this.resetMessage = '';
      this.resetError = '';
      try {
        const res = await fetch('http://localhost:3000/api/auth/reset-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(this.resetForm)
        });
        const data = await res.json();
        if (!res.ok) {
          this.resetError = data.error || 'Unable to reset password';
          return;
        }
        this.resetMessage = 'Password reset successfully! You can now log in.';
        this.resetForm = { email: '', newPassword: '' };
      } catch (err) {
        this.resetError = 'Unable to reach server.';
      }
    }
  }
};
</script>