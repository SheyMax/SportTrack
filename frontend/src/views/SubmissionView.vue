<template>
  <div>
    <h2>Task Submissions &amp; Grading</h2>

    <div class="card">
      <h3>Tasks</h3>
      <div v-for="task in tasks" :key="task.taskID" style="margin-bottom: 10px;">
        <strong>{{ task.title }}</strong> (Deadline: {{ task.deadline }}, Max score: {{ task.maxScore }})
        <p>{{ task.instructions }}</p>
        <button @click="openSubmissions(task)">View Submissions</button>
      </div>
    </div>

    <div v-if="user && user.role === 'Player' && selectedTask" class="card">
      <h3>Submit Work for: {{ selectedTask.title }}</h3>
      <form @submit.prevent="uploadWork">
        <input v-model="filePath" placeholder="File name or URL (e.g. analysis.pdf)" required />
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
        <p><strong>File:</strong> {{ sub.filePath }}</p>
        <p><strong>Status:</strong> {{ sub.status }}</p>
        <p><strong>Score:</strong> {{ sub.score !== null ? sub.score : 'Not graded' }}</p>
        <p v-if="sub.feedback"><strong>Feedback:</strong> {{ sub.feedback }}</p>

        <form v-if="user && user.role === 'Coach'" @submit.prevent="submitGrade(sub)" style="margin-top: 10px;">
          <input v-model="gradeForms[sub.submissionID].score" type="number" :max="selectedTask.maxScore" min="0" placeholder="Score" required />
          <textarea v-model="gradeForms[sub.submissionID].feedback" placeholder="Feedback comments"></textarea>
          <button type="submit">Save Grade</button>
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
      selectedTask: null,
      submissions: [],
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
    async uploadWork() {
      this.message = '';
      this.error = '';
      const res = await fetch('http://localhost:3000/api/submissions/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          playerID: this.user.userID,
          taskID: this.selectedTask.taskID,
          filePath: this.filePath
        })
      });
      const data = await res.json();
      if (!res.ok) {
        this.error = data.error || 'Invalid file';
        return;
      }
      this.message = 'Submission saved successfully!';
      this.filePath = '';
      await this.openSubmissions(this.selectedTask);
    },
    async submitGrade(sub) {
      this.message = '';
      this.error = '';
      const form = this.gradeForms[sub.submissionID];
      const res = await fetch(`http://localhost:3000/api/submissions/${sub.submissionID}/grade`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          score: form.score,
          feedback: form.feedback,
          maxScore: this.selectedTask.maxScore
        })
      });
      const data = await res.json();
      if (!res.ok) {
        this.error = data.error || 'Invalid score';
        return;
      }
      this.message = 'Grade saved successfully!';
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