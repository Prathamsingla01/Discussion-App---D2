// ===== Data Store =====
let questions = [];
let selectedQuestionId = null;
let nextId = 1;

// ===== Show New Question Form =====
function showNewQuestionForm() {
    selectedQuestionId = null;
    document.getElementById('new-question-form-container').style.display = 'block';
    document.getElementById('question-detail-container').style.display = 'none';
    // Clear form fields
    document.getElementById('question-subject').value = '';
    document.getElementById('question-body').value = '';
    renderQuestionList();
}

// ===== Submit Question =====
function submitQuestion(event) {
    event.preventDefault();
    const subject = document.getElementById('question-subject').value.trim();
    const body = document.getElementById('question-body').value.trim();

    if (!subject || !body) return;

    const question = {
        id: nextId++,
        title: subject,
        body: body,
        votes: 0,
        responses: []
    };

    questions.push(question);
    renderQuestionList();

    // Keep the form visible with the submitted values shown
    // (matching the screenshot behavior)
}

// ===== Render Question List =====
function renderQuestionList() {
    const listEl = document.getElementById('question-list');
    const searchTerm = document.getElementById('search-input').value.trim().toLowerCase();

    let filtered = questions;
    if (searchTerm) {
        filtered = questions.filter(q =>
            q.title.toLowerCase().includes(searchTerm) ||
            q.body.toLowerCase().includes(searchTerm)
        );
    }

    // Sort by votes descending
    filtered.sort((a, b) => b.votes - a.votes);

    if (questions.length > 0 && filtered.length === 0) {
        listEl.innerHTML = '<div class="no-match">No match found</div>';
        return;
    }

    listEl.innerHTML = '';

    filtered.forEach(q => {
        const item = document.createElement('div');
        item.className = 'question-item' + (q.id === selectedQuestionId ? ' active' : '');
        item.id = 'question-item-' + q.id;

        item.innerHTML = `
            <div class="question-item-header">
                <div class="question-item-votes">
                    <button class="vote-btn upvote" onclick="event.stopPropagation(); voteQuestionInList(${q.id}, 1)" title="Upvote">&#9650;</button>
                    <span class="vote-count">${q.votes}</span>
                    <button class="vote-btn downvote" onclick="event.stopPropagation(); voteQuestionInList(${q.id}, -1)" title="Downvote">&#9660;</button>
                </div>
                <div class="question-item-content" onclick="selectQuestion(${q.id})">
                    <div class="question-item-title">${escapeHtml(q.title)}</div>
                    <div class="question-item-body">${escapeHtml(q.body)}</div>
                </div>
            </div>
        `;

        listEl.appendChild(item);
    });
}

// ===== Select a Question =====
function selectQuestion(id) {
    selectedQuestionId = id;
    document.getElementById('new-question-form-container').style.display = 'none';
    document.getElementById('question-detail-container').style.display = 'block';

    renderQuestionDetail();
    renderQuestionList(); // re-render to show active state
}

// ===== Render Question Detail =====
function renderQuestionDetail() {
    const q = questions.find(q => q.id === selectedQuestionId);
    if (!q) return;

    document.getElementById('detail-question-title').textContent = q.title;
    document.getElementById('detail-question-body').textContent = q.body;
    document.getElementById('question-vote-count').textContent = q.votes;

    renderResponses(q);

    // Clear response form
    document.getElementById('response-name').value = '';
    document.getElementById('response-comment').value = '';
}

// ===== Render Responses =====
function renderResponses(question) {
    const container = document.getElementById('responses-list');

    // Sort responses by votes descending
    const sorted = [...question.responses].sort((a, b) => b.votes - a.votes);

    container.innerHTML = '';

    sorted.forEach((r, idx) => {
        const card = document.createElement('div');
        card.className = 'response-card';
        card.id = 'response-card-' + r.id;

        card.innerHTML = `
            <div class="response-header">
                <div class="vote-controls">
                    <button class="vote-btn upvote" onclick="voteResponse(${r.id}, 1)" title="Upvote">&#9650;</button>
                    <span class="vote-count">${r.votes}</span>
                    <button class="vote-btn downvote" onclick="voteResponse(${r.id}, -1)" title="Downvote">&#9660;</button>
                </div>
                <div class="response-content">
                    <div class="response-name">${escapeHtml(r.name)}</div>
                    <div class="response-comment">${escapeHtml(r.comment)}</div>
                </div>
            </div>
        `;

        container.appendChild(card);
    });
}

// ===== Submit Response =====
let nextResponseId = 1;

function submitResponse(event) {
    event.preventDefault();
    const name = document.getElementById('response-name').value.trim();
    const comment = document.getElementById('response-comment').value.trim();

    if (!name || !comment) return;

    const q = questions.find(q => q.id === selectedQuestionId);
    if (!q) return;

    q.responses.push({
        id: nextResponseId++,
        name: name,
        comment: comment,
        votes: 0
    });

    renderQuestionDetail();
}

// ===== Vote on Question (from detail view) =====
function voteQuestion(delta) {
    const q = questions.find(q => q.id === selectedQuestionId);
    if (!q) return;
    q.votes += delta;
    document.getElementById('question-vote-count').textContent = q.votes;
    renderQuestionList();
}

// ===== Vote on Question (from list) =====
function voteQuestionInList(id, delta) {
    const q = questions.find(q => q.id === id);
    if (!q) return;
    q.votes += delta;
    renderQuestionList();

    // If currently viewing this question, update detail too
    if (selectedQuestionId === id) {
        document.getElementById('question-vote-count').textContent = q.votes;
    }
}

// ===== Vote on Response =====
function voteResponse(responseId, delta) {
    const q = questions.find(q => q.id === selectedQuestionId);
    if (!q) return;
    const r = q.responses.find(r => r.id === responseId);
    if (!r) return;
    r.votes += delta;
    renderResponses(q);
}

// ===== Resolve Question =====
function resolveQuestion() {
    questions = questions.filter(q => q.id !== selectedQuestionId);
    showNewQuestionForm();
}

// ===== Search / Filter =====
function filterQuestions() {
    renderQuestionList();
}

// ===== Utility: Escape HTML =====
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
