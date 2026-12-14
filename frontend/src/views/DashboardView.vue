<template>
  <div v-if="user">
    <h2>Welcome, {{ user.name }}</h2>
    <div class="card">
      <p><strong>Role:</strong> {{ user.role }}</p>
      <p><strong>Email:</strong> {{ user.email }}</p>
    </div>
    <p>Use the navigation bar above to manage or view schedules, task submissions, and grading.</p>

    <!-- Account Management Section (Administrator only) -->
    <div v-if="user.role === 'Administrator'" style="margin-top: 28px;">
      <h2>Account Management</h2>

      <div class="card">
        <h3>Create User Account</h3>
        <form @submit.prevent="createAccount">
          <input v-model="form.name" placeholder="Full name" required />
          <input v-model="form.email" type="email" placeholder="Email address" required />
          <input v-model="form.password" type="password" placeholder="Password" required />
          <select v-model="form.role">
            <option value="Player">Player</option>
            <option value="Coach">Coach</option>
            <option value="Administrator">Administrator</option>
          </select>
          <button type="submit">Create Account</button>
        </form>
        <p v-if="message" class="success">{{ message }}</p>
        <p v-if="error" class="error">{{ error }}</p>
      </div>

      <h3>Registered Accounts</h3>
      <div v-for="account in users" :key="account.userID" class="card">
        <strong>{{ account.name }}</strong> ({{ account.role }})<br />
        Email: {{ account.email }}
        <div v-if="account.userID !== user.userID" style="margin-top: 8px;">
          <button class="secondary" @click="deleteAccount(account.userID)">Delete Account</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      user: JSON.parse(localStorage.getItem('sporttrack_user')),
      users: [],
      form: {
        name: '',
        email: '',
        password: '',
        role: 'Player'
      },
      message: '',
      error: ''
    };
  },
  methods: {
    async loadUsers() {
      const res = await fetch('http://localhost:3000/api/auth/users');
      this.users = await res.json();
    },
    async createAccount() {
      this.message = '';
      this.error = '';
      const res = await fetch('http://localhost:3000/api/auth/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(this.form)
      });
      const data = await res.json();
      if (!res.ok) {
        this.error = data.error || 'Invalid account details';
        return;
      }
      this.message = 'Account created successfully!';
      this.form = { name: '', email: '', password: '', role: 'Player' };
      await this.loadUsers();
    },
    async deleteAccount(userID) {
      if (!confirm('Are you sure you want to delete this account?')) return;
      this.message = '';
      this.error = '';
      const res = await fetch(`http://localhost:3000/api/auth/users/${userID}`, {
        method: 'DELETE'
      });
      const data = await res.json();
      if (!res.ok) {
        this.error = data.error || 'Unable to delete account';
        return;
      }
      this.message = 'Account deleted successfully!';
      await this.loadUsers();
    }
  },
  mounted() {
    if (!this.user) {
      this.$router.push('/login');
      return;
    }
    if (this.user.role === 'Administrator') {
      this.loadUsers();
    }
  }
};
</script>