// Store our data and the user's choices globally
let appData = {};
let userAnswers = {};

// 1. Fetch the JSON data when the page loads
async function loadData() {
    try {
        const response = await fetch('questions.json');
        appData = await response.json();
        startQuiz(); // Kick off the app!
    } catch (error) {
        console.error("Error loading JSON:", error);
        document.getElementById('quiz-container').innerHTML = "<p>Error loading app data. Make sure you are running this on a local server (like Live Server) or GitHub Pages!</p>";
    }
}

// 2. Start the Quiz
function startQuiz() {
    renderQuestion(0);
}

// 3. Render a Question
function renderQuestion(questionIndex) {
    const container = document.getElementById('quiz-container');
    const question = appData.quiz_questions[questionIndex];

    // If there are no more questions, move to the workout generator!
    if (!question) {
        generateWorkout();
        return;
    }

    // Build the HTML for the question and buttons
    let html = `<h2>${question.text}</h2>`;
    
    question.options.forEach(option => {
        // We pass the question ID, the user's choice, and the next question's index to our click handler
        html += `<button class="btn" onclick="handleAnswer('${question.id}', '${option.value}', ${questionIndex + 1})">${option.label}</button>`;
    });

    container.innerHTML = html;
}

// 4. Handle Button Clicks
function handleAnswer(questionId, answerValue, nextIndex) {
    // Save their answer (e.g., userAnswers['goal'] = 'muscle')
    userAnswers[questionId] = answerValue;
    
    // Load the next question
    renderQuestion(nextIndex);
}

// 5. Generate the Final Workout
function generateWorkout() {
    // Hide the quiz, show the workout area
    document.getElementById('quiz-container').classList.add('hidden');
    const workoutContainer = document.getElementById('workout-container');
    workoutContainer.classList.remove('hidden');

    const userGoal = userAnswers.goal;
    const userFocus = userAnswers.focus;

    // Filter the exercise array based on user answers!
    const matchingExercises = appData.exercise_data.filter(exercise => {
        const matchesGoal = exercise.goals.includes(userGoal);
        const matchesFocus = exercise.body_part === userFocus || userFocus === 'full_body';
        return matchesGoal && matchesFocus;
    });

    // Build the HTML for the results
    let html = `<h2>Your Custom Routine 💪</h2>`;
    
    if (matchingExercises.length === 0) {
        html += `<p>No exact matches found. Try adjusting your focus!</p>`;
    } else {
        matchingExercises.forEach(ex => {
            html += `
                <div class="exercise-card">
                    <h3>${ex.emoji} ${ex.name}</h3>
                    <p><strong>Difficulty:</strong> ${ex.difficulty}</p>
                    <p>${ex.instructions}</p>
                    <p class="pro-tip">💡 <strong>Pro Tip:</strong> ${ex.pro_tip}</p>
                </div>
            `;
        });
    }

    // Add a reset button at the bottom
    html += `<button class="btn" style="background-color: transparent; color: #00ffcc;" onclick="location.reload()">🔄 Start Over</button>`;
    
    workoutContainer.innerHTML = html;
}

// Boot up the app
loadData();