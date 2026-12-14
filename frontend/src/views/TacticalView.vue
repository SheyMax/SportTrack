<template>
  <div>
    <h2>Tactical Sheets</h2>

    <!-- Coach Upload / Edit Form -->
    <div v-if="user && user.role === 'Coach'" class="card">
      <h3>{{ editingID ? 'Update Tactical Sheet' : 'Upload Tactical Sheet' }}</h3>
      <form @submit.prevent="submitSheet">
        <input v-model="form.title" placeholder="Sheet title" required />
        <textarea v-model="form.description" placeholder="Tactical description or briefing notes" required></textarea>
        <input v-model="form.filePath" placeholder="File name or URL (e.g. pressing-433.pdf)" required />
        <div style="display: flex; gap: 10px;">
          <button type="submit">{{ editingID ? 'Update Sheet' : 'Upload Sheet' }}</button>
          <button v-if="editingID" type="button" class="secondary" @click="cancelEdit">Cancel</button>
        </div>
      </form>
      <p v-if="message" class="success">{{ message }}</p>
      <p v-if="error" class="error">{{ error }}</p>
    </div>

    <h3>Available Tactical Sheets</h3>
    <p v-if="sheets.length === 0">No tactical sheets available yet.</p>
    <div v-for="sheet in sheets" :key="sheet.sheetID" class="card">
      <strong>{{ sheet.title }}</strong><br />
      <p>{{ sheet.description }}</p>
      <p><strong>File:</strong> {{ sheet.filePath }}</p>
      <p style="font-size: 0.85rem; color: #64748b;">Uploaded: {{ sheet.uploadDate }}</p>
      <div v-if="user && user.role === 'Coach'" style="margin-top: 8px; display: flex; gap: 8px;">
        <button @click="startEdit(sheet)">Edit</button>
        <button class="secondary" @click="deleteSheet(sheet.sheetID)">Delete</button>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      user: JSON.parse(localStorage.getItem('sporttrack_user')),
      sheets: [],
      editingID: null,
      form: {
        title: '',
        description: '',
        filePath: ''
      },
      message: '',
      error: ''
    };
  },
  methods: {
    async loadSheets() {
      const res = await fetch('http://localhost:3000/api/tactical-sheets');
      this.sheets = await res.json();
    },
    startEdit(sheet) {
      this.editingID = sheet.sheetID;
      this.form = {
        title: sheet.title,
        description: sheet.description,
        filePath: sheet.filePath
      };
      this.message = '';
      this.error = '';
    },
    cancelEdit() {
      this.editingID = null;
      this.form = { title: '', description: '', filePath: '' };
    },
    async submitSheet() {
      this.message = '';
      this.error = '';

      const url = this.editingID
        ? `http://localhost:3000/api/tactical-sheets/${this.editingID}`
        : 'http://localhost:3000/api/tactical-sheets';
      const method = this.editingID ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...this.form,
          coachID: this.user.userID
        })
      });
      const data = await res.json();
      if (!res.ok) {
        this.error = data.error || 'Invalid tactical sheet details';
        return;
      }

      this.message = this.editingID
        ? 'Tactical sheet updated successfully!'
        : 'Tactical sheet uploaded successfully!';
      this.cancelEdit();
      await this.loadSheets();
    },
    async deleteSheet(sheetID) {
      if (!confirm('Delete this tactical sheet?')) return;
      await fetch(`http://localhost:3000/api/tactical-sheets/${sheetID}`, {
        method: 'DELETE'
      });
      if (this.editingID === sheetID) {
        this.cancelEdit();
      }
      await this.loadSheets();
    }
  },
  mounted() {
    if (!this.user) {
      this.$router.push('/login');
      return;
    }
    this.loadSheets();
  }
};
</script>