<template>
  <div>
    <h2>Team Schedule</h2>

    <div v-if="user && user.role === 'Administrator'" class="card">
      <h3>Create Schedule Event</h3>
      <form @submit.prevent="submitSchedule">
        <input v-model="form.title" placeholder="Event title" required />
        <input v-model="form.date" type="date" required />
        <input v-model="form.time" placeholder="Time (e.g. 18:30)" required />
        <input v-model="form.location" placeholder="Location" required />
        <select v-model="form.eventType">
          <option value="Training">Training</option>
          <option value="Match">Match</option>
        </select>
        <button type="submit">Save Schedule</button>
      </form>
      <p v-if="message" class="success">{{ message }}</p>
      <p v-if="error" class="error">{{ error }}</p>
    </div>

    <h3>Upcoming Events</h3>
    <div v-for="item in schedules" :key="item.scheduleID" class="card">
      <strong>{{ item.title }}</strong> ({{ item.eventType }})<br />
      Date: {{ item.date }} | Time: {{ item.time }} | Location: {{ item.location }}
      <div v-if="user && user.role === 'Administrator'" style="margin-top: 8px;">
        <button class="secondary" @click="deleteSchedule(item.scheduleID)">Delete</button>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      user: JSON.parse(localStorage.getItem('sporttrack_user')),
      schedules: [],
      form: {
        title: '',
        date: '',
        time: '',
        location: '',
        eventType: 'Training'
      },
      message: '',
      error: ''
    };
  },
  methods: {
    async loadSchedules() {
      const res = await fetch('http://localhost:3000/api/schedules');
      this.schedules = await res.json();
    },
    async submitSchedule() {
      this.message = '';
      this.error = '';
      const res = await fetch('http://localhost:3000/api/schedules', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(this.form)
      });
      const data = await res.json();
      if (!res.ok) {
        this.error = data.error || 'Invalid schedule details';
        return;
      }
      this.message = 'Schedule created successfully!';
      this.form = { title: '', date: '', time: '', location: '', eventType: 'Training' };
      await this.loadSchedules();
    },
    async deleteSchedule(scheduleID) {
      await fetch(`http://localhost:3000/api/schedules/${scheduleID}`, {
        method: 'DELETE'
      });
      await this.loadSchedules();
    }
  },
  mounted() {
    if (!this.user) {
      this.$router.push('/login');
      return;
    }
    this.loadSchedules();
  }
};
</script>