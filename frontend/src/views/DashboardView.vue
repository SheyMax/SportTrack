<template>
  <div v-if="user">
    <h2>Welcome, {{ user.name }}</h2>
    <div class="card">
      <p><strong>Role:</strong> {{ user.role }}</p>
      <p><strong>Email:</strong> {{ user.email }}</p>
    </div>
    <p>Use the navigation bar above to manage or view schedules, tactical sheets, task submissions, and grading.</p>

    <!-- Change Password Section (All roles - Module 1) -->
    <div class="card" style="margin-top: 20px;">
      <h3>Change Password</h3>
      <form @submit.prevent="changePassword">
        <input v-model="pwdForm.currentPassword" type="password" placeholder="Current password" required />
        <input v-model="pwdForm.newPassword" type="password" placeholder="New password" required />
        <button type="submit">Update Password</button>
      </form>
      <p v-if="pwdMessage" class="success">{{ pwdMessage }}</p>
      <p v-if="pwdError" class="error">{{ pwdError }}</p>
    </div>

    <!-- Account Management Section (Administrator only - Module 2) -->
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
        <strong>{{ account.name }}</strong><br />
        Email: {{ account.email }}

        <div style="margin-top: 10px; display: flex; gap: 10px; align-items: center; flex-wrap: wrap;">
          <label :for="'role-' + account.userID"><strong>Role:</strong></label>
          <select
            :id="'role-' + account.userID"
            v-model="account.role"
            style="width: auto; min-width: 150px;"
            :disabled="account.userID === user.userID"
            @change="updateRole(account)"
          >
            <option value="Player">Player</option>
            <option value="Coach">Coach</option>
            <option value="Administrator">Administrator</option>
          </select>

          <button
            v-if="account.userID !== user.userID"
            class="secondary"
            @click="deleteAccount(account.userID)"
          >
            Delete Account
          </button>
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
      pwdForm: {
        currentPassword: '',
        newPassword: ''
      },
      pwdMessage: '',
      pwdError: '',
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
    async changePassword() {
      this.pwdMessage = '';
      this.pwdError = '';
      try {
        const res = await fetch('http://localhost:3000/api/auth/change-password', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userID: this.user.userID,
            currentPassword: this.pwdForm.currentPassword,
            newPassword: this.pwdForm.newPassword
          })
        });
        const data = await res.json();
        if (!res.ok) {
          this.pwdError = data.error || 'Unable to change password';
          return;
        }
        this.pwdMessage = 'Password updated successfully!';
        this.pwdForm = { currentPassword: '', newPassword: '' };
      } catch (err) {
        this.pwdError = 'Unable to reach server.';
      }
    },
    async loadUsers() {
      const res = await fetch('http://localhost:3000/api/auth/users');
      this.users = await res.json();
    },
    async createAccount() {
      this.message = '';
      this.error = '';
      try {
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
      } catch (err) {
        this.error = 'Unable to reach server.';
      }
    },
    async updateRole(account) {
      this.message = '';
      this.error = '';
      try {
        const res = await fetch(`http://localhost:3000/api/auth/users/${account.userID}/role`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ role: account.role })
        });
        const data = await res.json();
        if (!res.ok) {
          this.error = data.error || 'Unable to update role';
          await this.loadUsers();
          return;
        }
        this.message = `Role updated for ${account.name} (${account.role}).`;
      } catch (err) {
        this.error = 'Unable to reach server.';
      }
    },
    async deleteAccount(userID) {
      if (!confirm('Are you sure you want to delete this account?')) return;
      this.message = '';
      this.error = '';
      try {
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
      } catch (err) {
        this.error = 'Unable to reach server.';
      }
    }
  },
  mounted() {
    if (!this.user) {
      this.\$router.push('/login');
      return;
    }
    if (this.user.role === 'Administrator') {
      this.loadUsers();
    }
  }
};
</script>