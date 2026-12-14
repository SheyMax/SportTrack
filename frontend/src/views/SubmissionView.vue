<template>
  <div>
    <h2>Task Submissions &amp; Grading</h2>

    <!-- Coach Create / Edit Task Form (Module 5) -->
    <div v-if="user && user.role === 'Coach'" class="card">
      <h3>{{ editingTaskID ? 'Update Task' : 'Create New Task' }}</h3>
      <form @submit.prevent="submitTaskForm">
        <input v-model="taskForm.title" placeholder="Task title" required />
        <textarea v-model="taskForm.instructions" placeholder="Task instructions" required></textarea>
        <input v-model="taskForm.deadline" type="date" required />
        <input v-model.number="taskForm.maxScore" type="number" min="1" placeholder="Max score (e.g. 100)" required />
        <div style="display: flex; gap: 10px;">
          <button type="submit">{{ editingTaskID ? 'Update Task' : 'Create Task' }}</button>
          <button v-if="editingTaskID" type="button" class="secondary" @click="cancelTaskEdit">Cancel</button>
        </div>
      </form>
    </div>

    <div class="card">
      <h3>Tasks</h3>
      <div v-for="task in tasks" :key="task.taskID" style="margin-bottom: 14px; padding-bottom: 10px; border-bottom: 1px solid #e2e8f0;">
        <strong>{{ task.title }}</strong> (Deadline: {{ task.deadline }}, Max score: {{ task.maxScore }})
        <p>{{ task.instructions }}</p>
        <div style="display: flex; gap: 8px; flex-wrap: wrap;">
          <button @click="openSubmissions(task)">View Submissions</button>
          <button v-if="user && user.role === 'Coach'" class="secondary" @click="startTaskEdit(task)">Edit Task</button>
        </div>
      </div>
    </div>

    <!-- Player File Upload Form (Module 6) -->
    <div v-if="user && user.role === 'Player' && selectedTask" class="card">
      <h3>Submit Work for: {{ selectedTask.title }}</h3>
      <form @submit.prevent="uploadWork">
        <input type="file" @change="onFileChange" />
        <input v-model="filePath" placeholder="Or enter a file name / URL (e.g. analysis.pdf)" />
        <button type="submit">Submit Task</button>
      </form>
    </div>

    <p v-if="message" class="success">{{ message }}</p>
    <p v-if="error" class="error">{{ error }}</p>

    <div v-if="selectedTask">
      <h3>Submissions for: {{ selectedTask.title }}</h3>
      <p v-if="submissions.length === 0">No submissions yet.</p>
      <div v-for="sub in submissions" :key="sub.submissionID" class="card">
        <p><strong>Player:</strong> {{ sub.playerName }}</p>
        <p>
          <strong>File:</strong>
          <a
            v-if="sub.filePath && sub.filePath.startsWith('/uploads/')"
            :href="'http://localhost:3000' + sub.filePath"
            target="_blank"
          >
            {{ sub.filePath }}
          </a>
          <span v-else>{{ sub.filePath }}</span>
        </p>
        <p><strong>Status:</strong> {{ sub.status }}</p>

        <!-- Hide Draft score from Players -->
        <p v-if="user && (user.role === 'Coach' || sub.status === 'Graded')">
          <strong>Score:</strong> {{ sub.score !== null ? sub.score : 'Not graded' }}
        </p>
        <p v-else>
          <strong>Score:</strong> Pending publication
        </p>

        <p v-if="sub.feedback && (user.role === 'Coach' || sub.status === 'Graded')">
          <strong>Feedback:</strong> {{ sub.feedback }}
        </p>

        <!-- Coach Grading Controls -->
        <form v-if="user && user.role === 'Coach'" @submit.prevent="submitGrade(sub, 'Graded')" style="margin-top: 10px;">
          <input
            v-model="gradeForms[sub.submissionID].score"
            type="number"
            :max="selectedTask.maxScore"
            min="0"
            placeholder="Score"
            required
          />
          <textarea
            v-model="gradeForms[sub.submissionID].feedback"
            placeholder="Feedback comments"
          ></textarea>
          <div style="display: flex; gap: 8px; flex-wrap: wrap;">
            <button type="submit">Save &amp; Publish</button>
            <button type="button" @click="submitGrade(sub, 'Draft')">Save as Draft</button>
            <button type="button" class="secondary" @click="flagSubmission(sub)">Flag for Resubmission</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      user: JSON.parse(localStorage.getItem('sporttrack_user')),
      tasks: [],
      editingTaskID: null,
      taskForm: {
        title: '',
        instructions: '',
        deadline: '',
        maxScore: 100
      },
      selectedTask: null,
      submissions: [],
      selectedFile: null,
      filePath: '',
      gradeForms: {},
      message: '',
      error: ''
    };
  },
  methods: {
    async loadTasks() {
      const res = await fetch('http://localhost:3000/api/submissions/tasks');
      this.tasks = await res.json();
    },
    startTaskEdit(task) {
      this.editingTaskID = task.taskID;
      this.taskForm = {
        title: task.title,
        instructions: task.instructions,
        deadline: task.deadline,
        maxScore: task.maxScore
      };
      this.message = '';
      this.error = '';
    },
    cancelTaskEdit() {
      this.editingTaskID = null;
      this.taskForm = { title: '', instructions: '', deadline: '', maxScore: 100 };
    },
    async submitTaskForm() {
      this.message = '';
      this.error = '';
      const url = this.editingTaskID
        ? `http://localhost:3000/api/submissions/tasks/${this.editingTaskID}`
        : 'http://localhost:3000/api/submissions/tasks';
      const method = this.editingTaskID ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...this.taskForm,
          coachID: this.user.userID
        })
      });
      const data = await res.json();
      if (!res.ok) {
        this.error = data.error || 'Invalid task details';
        return;
      }
      this.message = this.editingTaskID ? 'Task updated successfully!' : 'Task created successfully!';
      this.cancelTaskEdit();
      await this.loadTasks();
    },
    async openSubmissions(task) {
      this.selectedTask = task;
      this.message = '';
      this.error = '';
      const res = await fetch(`http://localhost:3000/api/submissions/task/${task.taskID}`);
      this.submissions = await res.json();
      const forms = {};
      this.submissions.forEach((sub) => {
        forms[sub.submissionID] = {
          score: sub.score ?? '',
          feedback: sub.feedback ?? ''
        };
      });
      this.gradeForms = forms;
    },
    onFileChange(event) {
      this.selectedFile = event.target.files[0] || null;
    },
    async uploadWork() {
      this.message = '';
      this.error = '';

      if (!this.selectedFile && !this.filePath.trim()) {
        this.error = 'Please choose a file or enter a file name/URL.';
        return;
      }

      const formData = new FormData();
      formData.append('playerID', this.user.userID);
      formData.append('taskID', this.selectedTask.taskID);
      if (this.selectedFile) {
        formData.append('file', this.selectedFile);
      } else {
        formData.append('filePath', this.filePath.trim());
      }

      const res = await fetch('http://localhost:3000/api/submissions/submit', {
        method: 'POST',
        body: formData
      });
      const data = await res.json();
      if (!res.ok) {
        this.error = data.error || 'Invalid file';
        return;
      }
      this.message = 'Submission saved successfully!';
      this.filePath = '';
      this.selectedFile = null;
      await this.openSubmissions(this.selectedTask);
    },
    async submitGrade(sub, status = 'Graded') {
      this.message = '';
      this.error = '';
      const form = this.gradeForms[sub.submissionID];
      const res = await fetch(`http://localhost:3000/api/submissions/${sub.submissionID}/grade`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          score: form.score,
          feedback: form.feedback,
          maxScore: this.selectedTask.maxScore,
          status
        })
      });
      const data = await res.json();
      if (!res.ok) {
        this.error = data.error || 'Invalid score';
        return;
      }
      this.message = status === 'Draft' ? 'Draft saved!' : 'Grade published successfully!';
      await this.openSubmissions(this.selectedTask);
    },
    async flagSubmission(sub) {
      this.message = '';
      this.error = '';
      const res = await fetch(`http://localhost:3000/api/submissions/${sub.submissionID}/flag`, {
        method: 'PUT'
      });
      const data = await res.json();
      if (!res.ok) {
        this.error = data.error || 'Unable to flag submission';
        return;
      }
      this.message = 'Submission flagged for resubmission.';
      await this.openSubmissions(this.selectedTask);
    }
  },
  mounted() {
    if (!this.user) {
      this.$router.push('/login');
      return;
    }
    this.loadTasks();
  }
};
</script>