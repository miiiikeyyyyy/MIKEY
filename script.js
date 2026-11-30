
// ========================================
// SUPABASE CONNECTION
// ========================================

const SUPABASE_URL = "https://cdmljgvtogdodethslys.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_IyUPQuKay-dzKZ_R4mtddA_pcjY1HY3";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
);


// ========================================
// HTML ELEMENTS
// ========================================

const loginScreen = document.getElementById("loginScreen");
const appContent = document.getElementById("appContent");
const loginForm = document.getElementById("loginForm");
const loginMessage = document.getElementById("loginMessage");
const logoutButton = document.getElementById("logoutButton");

const studentForm = document.getElementById("studentForm");
const studentTable = document.getElementById("studentTable");
const searchInput = document.getElementById("searchInput");

const totalStudents = document.getElementById("totalStudents");
const maleStudents = document.getElementById("maleStudents");
const femaleStudents = document.getElementById("femaleStudents");

let students = [];


// ========================================
// LOGIN
// ========================================

loginForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPassword").value;

    loginMessage.textContent = "Signing in...";

    const { data, error } = await supabaseClient.auth.signInWithPassword({
        email: email,
        password: password
    });

    if (error) {
        loginMessage.textContent = "Login failed: " + error.message;
        return;
    }

    loginForm.reset();
    loginMessage.textContent = "";

    await showDashboard();
});


// ========================================
// SHOW DASHBOARD
// ========================================

async function showDashboard() {
    loginScreen.hidden = true;
    appContent.hidden = false;

    await loadStudents();
}


// ========================================
// LOGOUT
// ========================================

logoutButton.addEventListener("click", async function() {
    const { error } = await supabaseClient.auth.signOut();

    if (error) {
        alert("Logout failed: " + error.message);
        return;
    }

    students = [];
    studentTable.innerHTML = "";
    updateStatistics();

    appContent.hidden = true;
    loginScreen.hidden = false;
});


// ========================================
// LOAD STUDENTS FROM SUPABASE
// ========================================

async function loadStudents() {
    const { data, error } = await supabaseClient
        .from("students")
        .select("*")
        .order("created_at", { ascending: false });

    if (error) {
        alert("Unable to load students: " + error.message);
        return;
    }

    students = data.map(student => ({
        databaseId: student.id,
        id: student.student_id,
        name: student.full_name,
        course: student.course,
        year: student.year_level,
        gender: student.gender || ""
    }));

    displayStudents();
}


// ========================================
// DISPLAY STUDENTS
// ========================================

function displayStudents(records = students) {
    studentTable.innerHTML = "";

    records.forEach(student => {
        const row = document.createElement("tr");

        const values = [
            student.id,
            student.name,
            student.course,
            student.year,
            student.gender
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        const actionCell = document.createElement("td");

        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.className = "action-button edit-button";
        editButton.dataset.action = "edit";
        editButton.dataset.id = student.databaseId;

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "action-button delete-button";
        deleteButton.dataset.action = "delete";
        deleteButton.dataset.id = student.databaseId;

        actionCell.appendChild(editButton);
        actionCell.appendChild(deleteButton);

        row.appendChild(actionCell);
        studentTable.appendChild(row);
    });

    updateStatistics();
}


// ========================================
// DASHBOARD STATISTICS
// ========================================

function updateStatistics() {
    totalStudents.textContent = students.length;

    maleStudents.textContent = students.filter(
        student => student.gender === "Male"
    ).length;

    femaleStudents.textContent = students.filter(
        student => student.gender === "Female"
    ).length;
}


// ========================================
// ADD STUDENT
// ========================================

studentForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const id = document.getElementById("studentId").value.trim();
    const name = document.getElementById("studentName").value.trim();
    const course = document.getElementById("studentCourse").value.trim();
    const year = document.getElementById("studentYear").value;
    const gender = document.getElementById("studentGender").value;

    const existingStudent = students.find(
        student => student.id.toLowerCase() === id.toLowerCase()
    );

    if (existingStudent) {
        alert("This Student ID already exists!");
        return;
    }

    const { error } = await supabaseClient
        .from("students")
        .insert([{
            student_id: id,
            full_name: name,
            course: course,
            year_level: year,
            gender: gender
        }]);

    if (error) {
        alert("Unable to add student: " + error.message);
        return;
    }

    studentForm.reset();
    await loadStudents();

    alert("Student successfully added!");
});


// ========================================
// SEARCH STUDENTS
// ========================================

searchInput.addEventListener("input", function() {
    const searchValue = searchInput.value.toLowerCase();

    const filteredStudents = students.filter(student =>
        student.id.toLowerCase().includes(searchValue) ||
        student.name.toLowerCase().includes(searchValue) ||
        student.course.toLowerCase().includes(searchValue) ||
        student.year.toLowerCase().includes(searchValue) ||
        student.gender.toLowerCase().includes(searchValue)
    );

    displayStudents(filteredStudents);
});


// ========================================
// EDIT AND DELETE STUDENTS
// ========================================

studentTable.addEventListener("click", async function(event) {
    const button = event.target.closest("button");

    if (!button) return;

    const databaseId = Number(button.dataset.id);

    const student = students.find(
        item => item.databaseId === databaseId
    );

    if (!student) return;

    // EDIT STUDENT
    if (button.dataset.action === "edit") {
        const newName = prompt(
            "Enter new student name:",
            student.name
        );

        if (newName === null) return;

        if (!newName.trim()) {
            alert("Student name cannot be empty!");
            return;
        }

        const newCourse = prompt(
            "Enter new course:",
            student.course
        );

        if (newCourse === null) return;

        if (!newCourse.trim()) {
            alert("Course cannot be empty!");
            return;
        }

        const { error } = await supabaseClient
            .from("students")
            .update({
                full_name: newName.trim(),
                course: newCourse.trim()
            })
            .eq("id", databaseId);

        if (error) {
            alert("Unable to update student: " + error.message);
            return;
        }

        await loadStudents();
        alert("Student information updated!");
    }

    // DELETE STUDENT
    if (button.dataset.action === "delete") {
        const confirmation = confirm(
            "Are you sure you want to delete this student?"
        );

        if (!confirmation) return;

        const { error } = await supabaseClient
            .from("students")
            .delete()
            .eq("id", databaseId);

        if (error) {
            alert("Unable to delete student: " + error.message);
            return;
        }

        await loadStudents();
        alert("Student successfully deleted!");
    }
});


// ========================================
// CHECK EXISTING LOGIN SESSION
// ========================================

async function initializeApp() {
    const { data, error } = await supabaseClient.auth.getSession();

    if (error) {
        alert("Unable to check login session: " + error.message);
        return;
    }

    if (data.session) {
        await showDashboard();
    } else {
        loginScreen.hidden = false;
        appContent.hidden = true;
    }
}

initializeApp();

console.log("Student Management System initialized!");
