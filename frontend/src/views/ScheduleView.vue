<template>
  <div>
    <h2>Team Schedule</h2>

    <!-- Team Notifications -->
    <div v-if="notifications.length > 0" class="card">
      <h3>Recent Notifications</h3>
      <ul style="padding-left: 18px; color: #334155;">
        <li v-for="notif in notifications" :key="notif.notificationID" style="margin-bottom: 4px;">
          {{ notif.message }}
        </li>
      </ul>
    </div>

    <!-- Admin Create / Edit Form -->
    <div v-if="user && user.role === 'Administrator'" class="card">
      <h3>{{ editingID ? 'Edit Schedule Event' : 'Create Schedule Event' }}</h3>
      <form @submit.prevent="submitSchedule">
        <input v-model="form.title" placeholder="Event title" required />
        <input v-model="form.date" type="date" required />
        <input v-model="form.time" placeholder="Time (e.g. 18:30)" required />
        <input v-model="form.location" placeholder="Location" required />
        <select v-model="form.eventType">
          <option value="Training">Training</option>
          <option value="Match">Match</option>
        </select>
        <div style="display: flex; gap: 10px;">
          <button type="submit">{{ editingID ? 'Update Schedule' : 'Save Schedule' }}</button>
          <button v-if="editingID" type="button" class="secondary" @click="cancelEdit">Cancel</button>
        </div>
      </form>
      <p v-if="message" class="success">{{ message }}</p>
      <p v-if="error" class="error">{{ error }}</p>
    </div>

    <h3>Upcoming Events</h3>
    <p v-if="schedules.length === 0">No scheduled events yet.</p>
    <div v-for="item in schedules" :key="item.scheduleID" class="card">
      <strong>{{ item.title }}</strong> ({{ item.eventType }})<br />
      Date: {{ item.date }} | Time: {{ item.time }} | Location: {{ item.location }}
      <div v-if="user && user.role === 'Administrator'" style="margin-top: 8px; display: flex; gap: 8px;">
        <button @click="startEdit(item)">Edit</button>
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
      notifications: [],
      editingID: null,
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
    async loadNotifications() {
      const res = await fetch('http://localhost:3000/api/schedules/notifications');
      if (res.ok) {
        this.notifications = await res.json();
      }
    },
    startEdit(item) {
      this.editingID = item.scheduleID;
      this.form = {
        title: item.title,
        date: item.date,
        time: item.time,
        location: item.location,
        eventType: item.eventType
      };
      this.message = '';
      this.error = '';
    },
    cancelEdit() {
      this.editingID = null;
      this.form = { title: '', date: '', time: '', location: '', eventType: 'Training' };
    },
    async submitSchedule() {
      this.message = '';
      this.error = '';

      const url = this.editingID
        ? `http://localhost:3000/api/schedules/${this.editingID}`
        : 'http://localhost:3000/api/schedules';
      const method = this.editingID ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(this.form)
      });
      const data = await res.json();
      if (!res.ok) {
        this.error = data.error || 'Invalid schedule details';
        return;
      }

      this.message = this.editingID
        ? 'Schedule updated successfully!'
        : 'Schedule created successfully!';
      this.cancelEdit();
      await this.loadSchedules();
      await this.loadNotifications();
    },
    async deleteSchedule(scheduleID) {
      await fetch(`http://localhost:3000/api/schedules/${scheduleID}`, {
        method: 'DELETE'
      });
      if (this.editingID === scheduleID) {
        this.cancelEdit();
      }
      await this.loadSchedules();
    }
  },
  mounted() {
    if (!this.user) {
      this.$router.push('/login');
      return;
    }
    this.loadSchedules();
    this.loadNotifications();
  }
};
</script>